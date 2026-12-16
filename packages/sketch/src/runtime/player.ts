import { type BindGestures, createLifecycle } from "./lifecycle";
import { createScheduler } from "./scheduler";

import type { CanvasRender, SketchDefinition } from "./types";

interface PlayerOptions {
	bindGestures?: BindGestures;
	onError?: (error: Error) => void;
}

export function createPlayer({ bindGestures, onError = console.error }: PlayerOptions = {}) {
	const scheduler = createScheduler(render);
	let lifecycle: ReturnType<typeof createLifecycle> | undefined;
	let params: Partial<CanvasRender> = {};
	let needsDraw = false;
	let pendingSteps = 0;

	function reportError(error: unknown) {
		onError(error instanceof Error ? error : new Error(String(error)));
	}

	function schedule() {
		if (!lifecycle || !params.context || !(params.width ?? 0) || !(params.height ?? 0)) {
			return;
		}

		if (needsDraw || pendingSteps || (params.loop && lifecycle.canAnimate)) {
			scheduler.schedule();
		}
	}

	function invalidate() {
		// During playback the next tick already paints the latest state at the target FPS.
		if (!params.loop && lifecycle?.canDraw) {
			needsDraw = true;
			schedule();
		}
	}

	function handleGesture(apply: VoidFunction) {
		try {
			apply();
			invalidate();
		} catch (error) {
			unregister();
			reportError(error);
		}
	}

	function render(timestamp: number) {
		const { autoclear = false, context, height = 0, loop = false, pixelRatio = 1, width = 0 } = params;

		if (!lifecycle || !context || !height || !width) {
			return;
		}

		// Finish requested steps at their fixed duration even if playback has just resumed.
		const stepping = pendingSteps > 0;
		const advancing = stepping || (loop && !lifecycle.needsLayout);
		const time = scheduler.tick(timestamp, {
			advancing,
			immediate: needsDraw,
			loop: loop && !stepping
		});

		if (time) {
			if (stepping) {
				pendingSteps--;
			}

			needsDraw = false;

			try {
				lifecycle.render({
					autoclear,
					context,
					height,
					loop,
					pixelRatio,
					width
				}, time, advancing);
			} catch (error) {
				unregister();
				reportError(error);
			}
		}

		schedule();
	}

	function unregister() {
		scheduler.reset();
		needsDraw = false;
		pendingSteps = 0;
		const previous = lifecycle;
		lifecycle = undefined;
		previous?.dispose(reportError);
	}

	function register(renderer: SketchDefinition) {
		unregister();
		lifecycle = createLifecycle(renderer, handleGesture, bindGestures);
		needsDraw = true;
		schedule();
	}

	function updateParams(next: Partial<CanvasRender>) {
		const resized = ([ "context", "height", "pixelRatio", "width" ] as const).some(key =>
			next[key] !== undefined && next[key] !== params[key]
		);

		if (next.loop !== undefined && next.loop !== params.loop) {
			scheduler.cancel();
		}

		if (resized) {
			lifecycle?.resize();
		}

		if (resized || (next.autoclear !== undefined && next.autoclear !== params.autoclear)) {
			needsDraw = true;
		}

		params = {
			...params,
			...next
		};
		scheduler.setFps(params.fps);
		schedule();
	}

	function step() {
		if (!params.loop && lifecycle?.canAnimate) {
			pendingSteps++;
			schedule();
		}
	}

	return {
		invalidate,
		register,
		step,
		unregister,
		updateParams
	};
}
