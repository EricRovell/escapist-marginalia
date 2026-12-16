import type { BindCanvasGesturesOptions, CanvasRender, FrameInfo, SetupRenderer, SketchDefinition } from "./types";

export type BindGestures = (options: BindCanvasGesturesOptions) => VoidFunction;

export function createLifecycle(renderer: SketchDefinition, dispatch: BindCanvasGesturesOptions["dispatch"], bindGestures?: BindGestures) {
	let gestureCleanup: undefined | VoidFunction;
	let setupCleanup: ReturnType<SetupRenderer>;
	let layout: "resize" | "setup" | undefined = "setup";
	let frame = 0;

	function cleanSetup() {
		const cleanup = setupCleanup;
		setupCleanup = undefined;

		if (typeof cleanup === "function") {
			cleanup();
		}
	}

	function resize() {
		layout ??= "resize";
	}

	function render({ autoclear, context, height, pixelRatio, width }: CanvasRender, time: Omit<FrameInfo, "frame">, advancing: boolean) {
		const tick = {
			...time,
			frame,
			height,
			width
		};
		const args = {
			...tick,
			context
		};

		if (layout) {
			context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
			context.clearRect(0, 0, width, height);

			if (layout === "resize" && renderer.resize) {
				renderer.resize(args);
			} else {
				cleanSetup();
				setupCleanup = renderer.setup?.(args);
			}

			if (renderer.gestures && bindGestures) {
				gestureCleanup?.();
				gestureCleanup = bindGestures({
					canvas: context.canvas,
					dispatch,
					gestures: renderer.gestures,
					height,
					width
				});
			}

			layout = undefined;
		} else if (autoclear && renderer.draw) {
			context.save();
			context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
			context.clearRect(0, 0, width, height);
			context.restore();
		}

		if (advancing) {
			renderer.update?.(tick);
		}

		renderer.draw?.(args);

		if (renderer.draw || (advancing && renderer.update)) {
			frame++;
		}
	}

	function dispose(reportError: (error: unknown) => void) {
		for (const cleanup of [ gestureCleanup, cleanSetup, renderer.dispose ]) {
			try {
				cleanup?.();
			} catch (error) {
				reportError(error);
			}
		}
	}

	return {
		canAnimate: Boolean(renderer.draw ?? renderer.update),
		canDraw: Boolean(renderer.draw),
		dispose,
		get needsLayout() {
			return Boolean(layout);
		},
		render,
		resize
	};
}
