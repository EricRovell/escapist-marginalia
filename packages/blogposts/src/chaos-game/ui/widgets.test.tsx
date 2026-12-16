// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, assert, expect, test, vi } from "vitest";

import { ChaosGameRules, ChaosGameSteps, PolygonDensityMap, RandomRestriction, RestrictionSubsets, SquareRestrictions } from "./index";

let dispose: VoidFunction;

afterEach(() => {
	dispose();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

function mockCanvas() {
	class Observer {
		disconnect = vi.fn();
		observe = vi.fn();
	}

	vi.stubGlobal("ResizeObserver", Observer);
	vi.stubGlobal("IntersectionObserver", Observer);
	vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
}

function moveSlider(value: number, index = 0) {
	const input = document.querySelectorAll<HTMLInputElement>("input[type=range]")[index];
	input.valueAsNumber = value;
	input.dispatchEvent(new Event("input", { bubbles: true }));
	flush();
}

test("walks the triangle, toggles the paths and points independently, and starts over", () => {
	dispose = render(() => <ChaosGameRules />, document.body);
	flush();
	const [ step, hundred, reset ] = document.querySelectorAll("button");
	const [ paths, points ] = document.querySelectorAll("input");

	expect(reset.disabled).toBe(true);
	step.click();
	flush();
	const [ jump, remaining ] = document.querySelectorAll("line");

	for (const axis of [ "x", "y" ]) {
		const midpoint = Number(jump.getAttribute(axis + "2"));
		expect(midpoint * 2).toBeCloseTo(Number(remaining.getAttribute(axis + "2")));
	}

	hundred.click();
	flush();
	expect(document.querySelector("strong")?.textContent).toBe("101");
	paths.click();
	flush();
	expect(document.querySelector("polyline")).toBeNull();
	expect(document.querySelectorAll("circle")).toHaveLength(101);
	points.click();
	flush();
	expect(document.querySelectorAll("circle")).toHaveLength(0);
	reset.click();
	flush();
	expect(document.querySelector("strong")?.textContent).toBe("0");
	expect(reset.disabled).toBe(true);
});

test("shows each half-size polygon separately and in the combined density map", () => {
	dispose = render(() => <PolygonDensityMap lang="ru" />, document.body);
	flush();
	expect(document.querySelectorAll("polygon[transform]")).toHaveLength(8);
	moveSlider(5);
	expect(document.querySelectorAll("polygon[transform]")).toHaveLength(10);
	expect(document.querySelector("input")?.getAttribute("aria-label")).toContain("сторон");
});

test("compares the three restricted squares using the localized captions", () => {
	mockCanvas();
	dispose = render(() => <SquareRestrictions lang="ru" />, document.body);
	flush();
	expect(document.querySelectorAll("canvas")).toHaveLength(3);
	expect(document.querySelector("figcaption")?.textContent).toContain("два раза подряд");
});

test("paginates every nonempty subset and resets the page on polygon changes", () => {
	mockCanvas();
	dispose = render(() => <RestrictionSubsets />, document.body);
	flush();
	const [ previous, next ] = document.querySelectorAll("button");
	const page = document.querySelector("select");
	assert(page);

	expect(document.querySelectorAll("canvas")).toHaveLength(8);
	expect(previous.disabled).toBe(true);
	next.click();
	flush();
	expect(document.querySelectorAll("canvas")).toHaveLength(7);
	expect(next.disabled).toBe(true);

	moveSlider(9);
	expect(page.value).toBe("1");
	expect(page.options).toHaveLength(64);
	page.value = "64";
	page.dispatchEvent(new Event("change", { bubbles: true }));
	flush();
	expect(document.querySelectorAll("figcaption")).toHaveLength(7);
	expect(document.querySelectorAll("figcaption")[6].textContent).toBe("{ 1, 2, 3, 4, 5, 6, 7, 8, 9 }");

	moveSlider(3);
	expect(page.value).toBe("1");
	expect(page.options).toHaveLength(1);
	expect(document.querySelectorAll("canvas")).toHaveLength(7);
});

test("shows generated restrictions for the last and penultimate vertices", () => {
	mockCanvas();
	dispose = render(() => <RandomRestriction />, document.body);
	flush();
	const sets = () => [ ...document.querySelectorAll("dd") ].map(item => item.textContent);
	const generate = document.querySelector("button");
	assert(generate);

	expect(sets()).toStrictEqual([ "{ 1 }", "{ 3 }" ]);
	vi.spyOn(Math, "random").mockReturnValue(0);
	generate.click();
	flush();
	expect(sets()).toStrictEqual([ "{ 1 }", "{ 1 }" ]);
	moveSlider(3);
	expect(sets()).toStrictEqual([ "{ 1 }", "{ 3 }" ]);
});

test("keeps the coefficient and fixed-distance controls independent", () => {
	mockCanvas();
	dispose = render(() => (
		<>
			<ChaosGameSteps />
			<ChaosGameSteps factor={false} />
		</>
	), document.body);
	flush();

	moveSlider(0.43, 1);
	moveSlider(5, 2);
	moveSlider(100, 3);
	expect([ ...document.querySelectorAll("output") ].map(output => output.textContent))
		.toStrictEqual([ "4", "0.43", "5", "100" ]);
});
