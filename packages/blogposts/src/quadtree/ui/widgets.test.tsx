// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, assert, expect, test } from "vitest";

import { ComparingObjects, QuadTreeDepth, QuadTreeQuery, QuadTreeViz } from "./index";

let dispose: VoidFunction;

afterEach(() => {
	dispose();
});

function moveSlider(value: number, index = 0) {
	const input = document.querySelectorAll<HTMLInputElement>("input[type=range]")[index];
	input.valueAsNumber = value;
	input.dispatchEvent(new Event("input", { bubbles: true }));
	flush();
}

function press(key: string) {
	const grid = document.querySelector("svg");
	assert(grid);
	grid.dispatchEvent(new KeyboardEvent("keydown", {
		bubbles: true,
		key
	}));
	flush();
}

function count() {
	return document.querySelector("output strong")?.textContent;
}

test("restricts the comparison to the four neighbors inside the circle", () => {
	dispose = render(() => <ComparingObjects lang="ru" />, document.body);
	flush();

	const toggle = document.querySelector("input");
	assert(toggle);
	expect(document.querySelectorAll("line")).toHaveLength(8);
	toggle.click();
	flush();
	expect(document.querySelectorAll("line")).toHaveLength(4);
	expect(document.querySelector("svg")?.getAttribute("aria-label")).toContain("четырьмя");
});

test("displays the cells at the chosen depth without the construction points", () => {
	dispose = render(() => <QuadTreeDepth />, document.body);
	flush();
	expect(count()).toBe("1");
	moveSlider(5);
	expect(count()).toBe("256");
	expect(document.querySelectorAll("rect")).toHaveLength(256);
	expect(document.querySelectorAll("circle")).toHaveLength(0);
});

test("splits on the fifth point and clears the points and quadrants together", () => {
	dispose = render(() => <QuadTreeViz />, document.body);
	flush();
	const [ populate, reset ] = document.querySelectorAll("button");

	expect(reset.disabled).toBe(true);

	for (const direction of [ "ArrowLeft", "ArrowUp", "ArrowRight", "ArrowRight" ]) {
		press(direction);
		press("Enter");
	}

	expect(document.querySelectorAll("rect")).toHaveLength(1);
	press("ArrowDown");
	press(" ");
	expect(count()).toBe("5");
	expect(document.querySelectorAll("rect")).toHaveLength(4);
	populate.click();
	flush();
	expect(count()).toBe("100");
	reset.click();
	flush();
	expect(count()).toBe("0");
	expect(document.querySelectorAll("rect")).toHaveLength(1);
	expect(document.querySelector("text")?.textContent).toBe("Touch to add points");
});

test("recomputes query matches when moving, resizing, switching shapes or replacing the points", () => {
	dispose = render(() => <QuadTreeQuery />, document.body);
	flush();
	const select = document.querySelector("select");
	const button = document.querySelector("button");
	assert(select && button);

	const checkMatches = (contains: (x: number, y: number) => boolean) => {
		const dots = [ ...document.querySelectorAll<SVGCircleElement>("circle") ]
			.filter(dot => Number(dot.getAttribute("r")) < 50);
		const inside = dots.filter(dot => contains(Number(dot.getAttribute("cx")), Number(dot.getAttribute("cy"))));

		expect(dots).toHaveLength(100);
		expect(count()).toBe(`${inside.length} / 100`);
		expect(dots.filter(dot => dot.getAttribute("r") === "10")).toStrictEqual(inside);
	};

	checkMatches((x, y) => Math.hypot(x - 500, y - 500) <= 150);
	moveSlider(300);
	checkMatches((x, y) => Math.hypot(x - 500, y - 500) <= 300);
	press("ArrowRight");
	checkMatches((x, y) => Math.hypot(x - 520, y - 500) <= 300);
	select.value = "rect";
	select.dispatchEvent(new Event("change", { bubbles: true }));
	flush();
	checkMatches((x, y) => x >= 370 && x <= 670 && y >= 400 && y <= 600);
	moveSlider(400);
	moveSlider(500, 1);
	checkMatches((x, y) => x >= 320 && x <= 720 && y >= 250 && y <= 750);
	button.click();
	flush();
	checkMatches((x, y) => x >= 320 && x <= 720 && y >= 250 && y <= 750);
});
