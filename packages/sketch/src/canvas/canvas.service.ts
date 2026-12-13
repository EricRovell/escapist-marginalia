import { bindCanvasGestures } from "./canvas.gestures";

import type { CanvasRender, RenderArguments, SetupRenderer, SketchDefinition } from "./canvas.types";

const STEP_DURATION = 1000 / 60;
const MAX_DELTA = 100;
const FRAME_TOLERANCE = 0.1;

function getFrameInterval(fps?: number) {
	const interval = fps !== undefined && Number.isFinite(fps) && fps > 0 ? 1000 / fps : 0;

	return Number.isFinite(interval) ? interval : 0;
}

export function createRenderService(onError: (error: Error) => void = console.error) {
	let frameId: null | number = null;
	let params: Partial<CanvasRender> = {
		autoclear: false,
		loop: false,
		pixelRatio: 1
	};

	let renderers: SketchDefinition = {};
	let gestureCleanup: undefined | VoidFunction;
	let setupCleanup: ReturnType<SetupRenderer>;
	let needsSetup = false;
	let needsResize = false;
	let needsDraw = false;
	let initialized = false;
	let failed = false;
	let pendingSteps = 0;
	let lastTimestamp: null | number = null;
	let nextFrameTime: null | number = null;
	let elapsedTime = 0;
	let frame = 0;

	function stop() {
		if (frameId !== null) {
			cancelAnimationFrame(frameId);
			frameId = null;
		}
	}

	function reportError(error: unknown) {
		failed = true;
		stop();
		onError(error instanceof Error ? error : new Error(String(error)));
	}

	function cleanSetup() {
		const cleanup = setupCleanup;
		setupCleanup = undefined;

		if (typeof cleanup === "function") {
			cleanup();
		}
	}

	function release() {
		const dispose = renderers.dispose;
		renderers = {};

		gestureCleanup?.();
		gestureCleanup = undefined;

		try {
			cleanSetup();
		} catch (error) {
			reportError(error);
		}

		try {
			dispose?.();
		} catch (error) {
			reportError(error);
		}
	}

	function schedule() {
		if (frameId !== null || failed || !params.context || !(params.width ?? 0) || !(params.height ?? 0)) {
			return;
		}

		if (!needsDraw && !pendingSteps && !(params.loop && renderers.draw)) {
			return;
		}

		frameId = requestAnimationFrame(timestamp => {
			frameId = null;
			render(timestamp);
		});
	}

	function handleGesture(apply: VoidFunction) {
		try {
			apply();

			// Active sketches already have a scheduled draw. Paused ones need a zero-time paint.
			if (!params.loop && renderers.draw) {
				needsDraw = true;
				schedule();
			}
		} catch (error) {
			release();
			reportError(error);
		}
	}

	function render(timestamp: number) {
		const { autoclear, context, height, loop, pixelRatio = 1, width } = params;

		if (!context || width === undefined || height === undefined || !width || !height || failed) {
			return;
		}

		try {
			const stepping = !loop && pendingSteps > 0;
			const interval = getFrameInterval(params.fps);

			if (loop && interval > 0 && !needsDraw && nextFrameTime !== null && timestamp + FRAME_TOLERANCE < nextFrameTime) {
				schedule();

				return;
			}

			if (loop && interval > 0) {
				// Keep the cadence after late frames, without drawing catch-up bursts.
				nextFrameTime = nextFrameTime === null || needsDraw
					? timestamp + interval
					: timestamp + interval - (timestamp - nextFrameTime) % interval;
			} else {
				nextFrameTime = null;
			}

			const deltaTime = stepping ? STEP_DURATION : loop && lastTimestamp !== null ? Math.min(Math.max(timestamp - lastTimestamp, 0), MAX_DELTA) : 0;
			lastTimestamp = loop ? timestamp : null;
			elapsedTime += deltaTime;
			const args: RenderArguments = {
				context,
				deltaTime,
				elapsedTime,
				frame,
				height,
				width
			};

			if (needsSetup || needsResize) {
				context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
				context.clearRect(0, 0, width, height);

				if (needsSetup || !renderers.resize) {
					cleanSetup();
					setupCleanup = renderers.setup?.(args);
				} else {
					renderers.resize(args);
				}

				if (renderers.gestures) {
					gestureCleanup?.();
					gestureCleanup = bindCanvasGestures({
						canvas: context.canvas,
						dispatch: handleGesture,
						gestures: renderers.gestures,
						height,
						width
					});
				}

				needsSetup = false;
				needsResize = false;
				initialized = true;
			} else if (autoclear && renderers.draw) {
				context.save();
				context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
				context.clearRect(0, 0, width, height);
				context.restore();
			}

			if (stepping) {
				pendingSteps--;
			}

			needsDraw = false;

			if (renderers.draw) {
				renderers.draw(args);
				frame++;
			}

			schedule();
		} catch (error) {
			release();
			reportError(error);
		}
	}

	function register(nextRenderers: SketchDefinition = {}) {
		stop();
		release();
		renderers = nextRenderers;
		failed = false;
		initialized = false;
		needsSetup = true;
		needsResize = false;
		needsDraw = true;
		pendingSteps = 0;
		lastTimestamp = null;
		nextFrameTime = null;
		elapsedTime = 0;
		frame = 0;
		schedule();
	}

	function updateParams(nextParams: Partial<CanvasRender>) {
		const resized = ([ "context", "height", "pixelRatio", "width" ] as const).some(key =>
			nextParams[key] !== undefined && nextParams[key] !== params[key]
		);

		const changed = Object.entries(nextParams).some(([ key, value ]) => key !== "fps" && value !== params[key as keyof CanvasRender]);
		const previousInterval = getFrameInterval(params.fps);

		params = {
			...params,
			...nextParams
		};

		if (getFrameInterval(params.fps) !== previousInterval) {
			nextFrameTime = null;
		}

		if (resized && initialized) {
			needsResize = true;
		}

		if (changed) {
			needsDraw = true;
		}

		schedule();
	}

	function unregister() {
		stop();
		release();
		needsDraw = false;
		pendingSteps = 0;
	}

	function setLoop(playing: boolean) {
		if (params.loop === playing) {
			return;
		}

		params.loop = playing;
		lastTimestamp = null;
		nextFrameTime = null;

		stop();
		schedule();
	}

	function step() {
		if (params.loop || failed || !renderers.draw) {
			return;
		}

		pendingSteps++;
		schedule();
	}

	return {
		register,
		setLoop,
		step,
		unregister,
		updateParams
	};
}
