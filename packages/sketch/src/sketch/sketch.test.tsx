// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, expect, test, vi } from "vitest";

import { createSketchPlayer } from "../solid";
import { Sketch } from "./sketch";

let dispose: undefined | VoidFunction;

afterEach(() => {
	dispose?.();
	dispose = undefined;
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

test("restores nested model defaults and removes keys added after mounting", () => {
	const defaults: { note?: string; points: number[] } = { points: [ 1, 2 ] };
	function Editor() {
		const player = createSketchPlayer({
			create: () => ({}),
			defaults
		});

		return (
			<>
				<button
					onClick={() => player.configure({
						note: "edited",
						points: [ ...player.params.points, 3 ]
					})}
				>
					Change
				</button>
				<button onClick={player.restoreDefaults}>Reset</button>
				<output>{JSON.stringify(player.params)}</output>
			</>
		);
	}

	dispose = render(() => <Editor />, document.body);
	const [ change, reset ] = document.querySelectorAll("button");
	const output = document.querySelector("output");
	change.click();
	flush();
	expect(output?.textContent).toContain("edited");
	expect(output?.textContent).toContain("[1,2,3]");
	reset.click();
	flush();
	expect(output?.textContent).toBe("{\"points\":[1,2]}");
});

function mockCanvas() {
	class Observer {
		disconnect = vi.fn();
		observe = vi.fn();
	}

	vi.stubGlobal("ResizeObserver", Observer);
	vi.stubGlobal("IntersectionObserver", Observer);

	return vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
}

test("plays, pauses and resets a standalone sketch without replacing the canvas", () => {
	mockCanvas();
	const createSketch = vi.fn(() => ({}));
	dispose = render(() => <Sketch createSketch={createSketch} loop={false} />, document.body);
	flush();
	const canvas = document.querySelector("canvas");
	expect(canvas?.hasAttribute("data-paused")).toBe(true);
	document.querySelector<HTMLButtonElement>("[aria-label=\"Play\"]")?.click();
	flush();
	expect(canvas?.hasAttribute("data-paused")).toBe(false);
	canvas?.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
	flush();
	expect(canvas?.hasAttribute("data-paused")).toBe(true);
	document.querySelector<HTMLButtonElement>("[aria-label=\"Reset sketch\"]")?.click();
	flush();
	expect(createSketch).toHaveBeenCalledTimes(2);
	expect(document.querySelector("canvas")).toBe(canvas);
});

test("suspends playback offscreen and preserves the same renderer across fullscreen", () => {
	mockCanvas();
	let intersect!: (entries: { isIntersecting: boolean }[]) => void;
	vi.stubGlobal("IntersectionObserver", class {
		disconnect = vi.fn();
		observe = vi.fn();
		constructor(callback: typeof intersect) {
			intersect = callback;
		}
	});
	vi.stubGlobal("scrollTo", vi.fn());
	const createSketch = vi.fn(() => ({}));
	dispose = render(() => <Sketch createSketch={createSketch} loop />, document.body);
	flush();
	const canvas = document.querySelector("canvas");
	const dialog = document.querySelector("dialog");

	if (!dialog) {
		throw new Error("Missing fullscreen dialog");
	}

	// jsdom renders a dialog element but does not implement its modal methods.
	dialog.showModal = () => { dialog.open = true; };
	dialog.close = () => { dialog.open = false; };
	expect(canvas?.hasAttribute("data-paused")).toBe(false);
	intersect([ { isIntersecting: false } ]);
	flush();
	expect(canvas?.hasAttribute("data-paused")).toBe(true);

	document.querySelector<HTMLButtonElement>("[aria-label=\"Fullscreen\"]")?.click();
	flush();
	expect(dialog.querySelector("canvas")).toBe(canvas);
	expect(canvas?.hasAttribute("data-paused")).toBe(false);
	document.querySelector<HTMLButtonElement>("[aria-label=\"Close fullscreen\"]")?.click();
	flush();
	expect(dialog.querySelector("canvas")).toBeNull();
	expect(document.querySelector("canvas")).toBe(canvas);
	expect(canvas?.hasAttribute("data-paused")).toBe(true);
	intersect([ { isIntersecting: true } ]);
	flush();
	expect(canvas?.hasAttribute("data-paused")).toBe(false);
	expect(createSketch).toHaveBeenCalledOnce();
});

test("recovers from a factory error when the user retries", () => {
	mockCanvas();
	const createSketch = vi.fn(() => ({})).mockImplementationOnce(() => {
		throw new Error("Cannot initialize");
	});

	dispose = render(() => <Sketch createSketch={createSketch} loop={false} />, document.body);
	flush();
	const alert = document.querySelector("[role=alert]");
	expect(alert?.textContent).toContain("Cannot initialize");
	alert?.querySelector("button")?.click();
	flush();
	expect(document.querySelector("[role=alert]")).toBeNull();
	expect(createSketch).toHaveBeenCalledTimes(2);
});

test("releases a failed configuration and retries with the last accepted parameters", () => {
	mockCanvas();
	const release = vi.fn();
	const onError = vi.fn();
	const error = new Error("Invalid size");
	const player = createSketchPlayer({
		create: () => ({
			configure: () => { throw error; },
			dispose: release
		}),
		defaults: { size: 10 }
	});
	dispose = render(() => <Sketch loop onError={onError} player={player} />, document.body);
	flush();
	player.configure({ size: -1 });
	flush();
	expect(player.isPaused()).toBe(true);
	expect(release).toHaveBeenCalledOnce();
	expect(onError).toHaveBeenCalledExactlyOnceWith(error);
	expect(document.querySelector("[role=alert]")?.textContent).toContain("Invalid size");
	player.restart();
	flush();
	expect(document.querySelector("[role=alert]")).toBeNull();
	expect(player.params.size).toBe(10);
});

test("applies live changes, repaints, steps and restarts the mounted instance independently", () => {
	const getContext = mockCanvas();
	vi.useFakeTimers();
	let resize!: (entries: { contentRect: DOMRect }[]) => void;
	vi.stubGlobal("ResizeObserver", class {
		disconnect = vi.fn();
		observe = vi.fn();
		constructor(callback: typeof resize) {
			resize = callback;
		}
	});
	getContext.mockReturnValue({
		clearRect: vi.fn(),
		setTransform: vi.fn()
	} as unknown as CanvasRenderingContext2D);

	const defaults = {
		count: 10,
		radius: 5,
		speed: 1
	};
	const draw = vi.fn<(model: typeof defaults) => void>();
	const update = vi.fn();
	const release = vi.fn();
	const create = vi.fn((model: typeof defaults) => ({
		configure: (changes: Partial<typeof defaults>) => {
			if ("count" in changes) {
				return "restart" as const;
			}

			return "radius" in changes ? "repaint" as const : "live" as const;
		},
		dispose: release,
		draw: () => draw({ ...model }),
		update
	}));
	const player = createSketchPlayer({
		create,
		defaults
	});
	dispose = render(() => <Sketch loop={false} player={player} />, document.body);
	flush();
	resize([ { contentRect: new DOMRect(0, 0, 400, 200) } ]);

	function frame() {
		flush();
		vi.advanceTimersToNextFrame();
	}

	frame();
	expect(draw).toHaveBeenCalledExactlyOnceWith(defaults);
	player.configure({ speed: 3 });
	frame();
	expect(draw).toHaveBeenCalledOnce();
	player.configure({ radius: 7 });
	player.configure({ radius: 9 });
	frame();
	expect(draw).toHaveBeenCalledTimes(2);
	expect(draw).toHaveBeenLastCalledWith({
		count: 10,
		radius: 9,
		speed: 3
	});
	expect(update).not.toHaveBeenCalled();
	player.step();
	frame();
	expect(update).toHaveBeenCalledOnce();
	expect(create).toHaveBeenCalledOnce();

	player.configure({ count: 20 });
	frame();
	expect(release).toHaveBeenCalledOnce();
	expect(create).toHaveBeenCalledTimes(2);
	expect(draw).toHaveBeenLastCalledWith({
		count: 20,
		radius: 9,
		speed: 3
	});
	player.configure({ radius: 12 });
	frame();
	expect(draw).toHaveBeenLastCalledWith({
		count: 20,
		radius: 12,
		speed: 3
	});
	player.restart();
	frame();
	expect(draw).toHaveBeenLastCalledWith({
		count: 20,
		radius: 12,
		speed: 3
	});
	player.restoreDefaults();
	frame();
	expect(create).toHaveBeenCalledTimes(4);
	expect(draw).toHaveBeenLastCalledWith(defaults);
	expect(update).toHaveBeenCalledOnce();
	expect(player.isPaused()).toBe(true);
	dispose();
	dispose = undefined;
	expect(release).toHaveBeenCalledTimes(4);
});
