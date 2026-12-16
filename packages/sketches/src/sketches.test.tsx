// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { type Component, createSignal, flush } from "solid-js";
import { afterEach, expect, test, vi } from "vitest";

import { ChaosGame } from "./chaos-game";
import { DigitalRain } from "./digital-rain";
import { Flocking } from "./flocking";
import boid from "./flocking/ui/boid.stories";
import { GeometricHive } from "./geometric-hive";
import { Parallax } from "./parallax";
import { PerlinPaint } from "./perlin-paint";
import { TheAttractor } from "./the-attractor";

let dispose: undefined | VoidFunction;

afterEach(() => {
	dispose?.();
	dispose = undefined;
	vi.useRealTimers();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function frame() {
	flush();
	vi.advanceTimersToNextFrame();
	flush();
	expect(document.querySelector("[role=alert]")).toBeNull();
}

function mount(Example: Component) {
	vi.useFakeTimers();
	vi.stubGlobal("matchMedia", () => ({ matches: true }));
	vi.stubGlobal("IntersectionObserver", class {
		disconnect = vi.fn();
		observe = vi.fn();
	});
	let resize!: (entries: { contentRect: DOMRect }[]) => void;
	vi.stubGlobal("ResizeObserver", class {
		disconnect = vi.fn();
		observe = vi.fn();
		constructor(callback: typeof resize) {
			resize = callback;
		}
	});
	const context = {
		arc: vi.fn(),
		beginPath: vi.fn(),
		get canvas() {
			return document.querySelector("canvas");
		},
		clearRect: vi.fn(),
		clip: vi.fn(),
		closePath: vi.fn(),
		fill: vi.fn(),
		fillRect: vi.fn(),
		fillText: vi.fn(),
		lineTo: vi.fn(),
		moveTo: vi.fn(),
		rect: vi.fn(),
		restore: vi.fn(),
		rotate: vi.fn(),
		save: vi.fn(),
		scale: vi.fn(),
		setTransform: vi.fn(),
		stroke: vi.fn(),
		translate: vi.fn()
	};
	vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
	dispose = render(() => <Example />, document.body);
	flush();
	resize([ { contentRect: new DOMRect(0, 0, 400, 300) } ]);
	frame();
	expect(context.canvas?.hasAttribute("data-paused")).toBe(true);

	return context;
}

function change(label: string, value: string, event = "change") {
	const input = [ ...document.querySelectorAll("input") ].find(item =>
		item.getAttribute("aria-label") === label || item.labels?.[0]?.textContent === label
	);

	if (!input) {
		throw new Error(`Missing ${label} input`);
	}

	input.value = value;
	input.dispatchEvent(new Event(event, { bubbles: true }));
	frame();
}

function click(label: string) {
	const button = [ ...document.querySelectorAll("button") ].find(item =>
		item.getAttribute("aria-label") === label || item.textContent === label
	);

	if (!button) {
		throw new Error(`Missing ${label} button`);
	}

	button.click();
	frame();
}

test("reprojects the paused stack on an edit without recreating the canvas", () => {
	const context = mount(Parallax);
	const canvas = context.canvas;
	context.fill.mockClear();
	change("Layer count", "3", "input");
	expect(context.fill).toHaveBeenCalledTimes(3 * (1 + 5));
	expect(context.setTransform).toHaveBeenCalledOnce();
	expect(context.canvas).toBe(canvas);
});

test("keeps a paused paint stroke on edits and clears it on reset", () => {
	const context = mount(PerlinPaint);
	context.canvas?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
	frame();
	expect(context.arc).toHaveBeenCalledOnce();
	change("Min diameter (%)", "20", "input");
	expect(context.arc).toHaveBeenCalledTimes(2);
	expect(document.querySelector<HTMLInputElement>("input[aria-label=\"Max diameter (%)\"]")?.value).toBe("20");
	click("Reset sketch");
	expect(context.arc).toHaveBeenCalledTimes(2);
	expect(document.querySelector<HTMLInputElement>("input[aria-label=\"Min diameter (%)\"]")?.value).toBe("20");
	click("Reset");
	expect(document.querySelector<HTMLInputElement>("input[aria-label=\"Min diameter (%)\"]")?.value).toBe("5");
});

test("keeps the flock on steering edits and rebuilds it on count changes", () => {
	const context = mount(Flocking);
	context.rotate.mockClear();
	change("Alignment", "2");
	expect(context.rotate).not.toHaveBeenCalled();
	change("Boids", "20");
	expect(context.rotate).toHaveBeenCalledTimes(20);
});

test("repaints the Boid playground without advancing its fixed-step simulation", () => {
	const [ scale, setScale ] = createSignal(5);
	const [ count, setCount ] = createSignal(1);
	const context = mount(() => <boid.component
		{...boid.args}
		count={count()}
		loop={false}
		scale={scale()}
	/>);
	const x = () => document.querySelector("[aria-label='First boid x']")?.textContent;
	expect(x()).toBe("200.00");
	click("Step one frame");
	expect(x()).toBe("201.50");
	context.moveTo.mockClear();
	setScale(7);
	frame();
	expect(context.moveTo).toHaveBeenCalledWith(0, -14);
	expect(x()).toBe("201.50");
	click("Step one frame");
	expect(x()).toBe("203.00");
	context.rotate.mockClear();
	setCount(3);
	frame();
	expect(context.rotate).toHaveBeenCalledTimes(3);
	expect(x()).toBe("200.00");
});

test("adds chaos points only on updates and pauses at the limit", () => {
	const context = mount(ChaosGame);
	expect(context.arc).not.toHaveBeenCalled();
	change("Limit", "20");
	click("Step one frame");
	expect(context.arc).toHaveBeenCalledTimes(10);
	change("Painting speed", "15");
	expect(context.setTransform).toHaveBeenCalledTimes(2);
	click("Play");
	expect(context.arc).toHaveBeenCalledTimes(20);
	expect(context.canvas?.hasAttribute("data-paused")).toBe(true);
	click("Add rule");
	expect(context.setTransform).toHaveBeenCalledTimes(2);
	change("Distances", "1, 2");
	expect(context.setTransform).toHaveBeenCalledTimes(3);
	click("Step one frame");
	expect(context.arc).toHaveBeenCalledTimes(35);
});

test.each([
	[ "Digital Rain", DigitalRain ],
	[ "Geometric Hive", GeometricHive ],
	[ "The Attractor", TheAttractor ]
] as const)("steps and resets %s without replacing its canvas", (_, Example) => {
	const context = mount(Example);
	const canvas = context.canvas;
	click("Step one frame");
	click("Reset sketch");
	expect(context.setTransform).toHaveBeenCalledTimes(2);
	expect(context.canvas).toBe(canvas);
});
