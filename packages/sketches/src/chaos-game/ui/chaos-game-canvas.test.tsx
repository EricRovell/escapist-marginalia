// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, expect, test, vi } from "vitest";

import { ChaosGameCanvas } from "./chaos-game-canvas";

let dispose: undefined | VoidFunction;

afterEach(() => {
	dispose?.();
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

test("draws in view, pauses at the limit and restarts on option or size changes", () => {
	vi.useFakeTimers();
	let resize!: (entries: { contentRect: DOMRect }[]) => void;
	let intersect!: (entries: { isIntersecting: boolean }[]) => void;

	vi.stubGlobal("ResizeObserver", class {
		disconnect = vi.fn();
		observe = vi.fn();
		constructor(callback: typeof resize) {
			resize = callback;
		}
	});
	vi.stubGlobal("IntersectionObserver", class {
		disconnect = vi.fn();
		observe = vi.fn();
		constructor(callback: typeof intersect) {
			intersect = callback;
		}
	});

	const context = {
		arc: vi.fn(),
		beginPath: vi.fn(),
		clearRect: vi.fn(),
		closePath: vi.fn(),
		fill: vi.fn(),
		setTransform: vi.fn(),
		translate: vi.fn()
	};
	vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);

	const [ limit, setLimit ] = createSignal(3);
	dispose = render(() => (
		<ChaosGameCanvas
			label="Triangle"
			options={{
				points_limit: limit(),
				polygon_visible: false,
				speed: 2
			}}
		/>
	), document.body);
	flush();

	function frame() {
		flush();
		vi.advanceTimersToNextFrame();
	}

	resize([ { contentRect: new DOMRect(0, 0, 400, 400) } ]);
	frame();
	frame();
	expect(context.arc).not.toHaveBeenCalled();

	intersect([ { isIntersecting: true } ]);
	frame();
	expect(context.arc).toHaveBeenCalledTimes(2);
	frame();
	frame();
	expect(context.arc).toHaveBeenCalledTimes(3);

	setLimit(1);
	frame();
	frame();
	expect(context.arc).toHaveBeenCalledTimes(4);
	resize([ { contentRect: new DOMRect(0, 0, 240, 240) } ]);
	frame();
	frame();
	expect(context.arc).toHaveBeenCalledTimes(5);
	expect(context.clearRect).toHaveBeenCalledTimes(3);
});
