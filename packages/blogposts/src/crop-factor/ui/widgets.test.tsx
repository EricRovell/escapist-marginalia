// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, assert, expect, test } from "vitest";

import { SENSORS } from "../consts";
import { CropFactorComparison, EquivalentFocalLength, FOVComparison, SensorProjection } from "./index";

let dispose: VoidFunction;

afterEach(() => {
	dispose();
});

function moveSlider(index: number, value: number) {
	const input = document.querySelectorAll("input")[index];
	input.valueAsNumber = value;
	input.dispatchEvent(new Event("input", { bubbles: true }));
	flush();
}

function select(input: HTMLSelectElement, value: number) {
	input.value = String(value);
	input.dispatchEvent(new Event("change", { bubbles: true }));
	flush();
}

test("crops the captured image to the sensor and keeps the original projection in place", () => {
	dispose = render(() => <FOVComparison lang="ru" />, document.body);
	flush();
	const [ lens, capture ] = document.querySelectorAll("svg[role=img]");
	const sensor = lens.querySelector(":scope > rect");
	const image = lens.querySelector("image");
	const diameter = image?.getAttribute("width");

	expect(sensor?.getAttribute("width")).toBe("36");
	moveSlider(0, 2);
	expect(sensor?.getAttribute("width")).toBe("18");
	expect(sensor?.getAttribute("height")).toBe("12");
	expect(capture.getAttribute("viewBox")).toBe("-9 -6 18 12");
	expect(image?.getAttribute("width")).toBe(diameter);
	expect(document.body.textContent).toContain("18 × 12 мм");
});

test("keeps the focal point in the diagram and updates the ray and sensor sizes together", () => {
	dispose = render(() => <SensorProjection />, document.body);
	flush();
	const [ diagram, projection ] = document.querySelectorAll("svg");
	const image = projection.querySelector("image");
	const firstWidth = Number(image?.getAttribute("width"));
	const [ full, sensor ] = diagram.querySelectorAll("rect");

	moveSlider(0, 120);
	moveSlider(1, 6);
	const focus = Number(diagram.querySelector("circle")?.getAttribute("cx"));
	expect(focus).toBeGreaterThan(0);
	expect(Number(full.getAttribute("x")) - focus).toBe(120);
	expect(sensor.getAttribute("height")).toBe("4");
	expect(projection.querySelector(":scope > rect")?.getAttribute("height")).toBe("4");
	expect(Number(image?.getAttribute("width"))).toBeCloseTo(firstWidth * 120 / 16);
});

test("updates either equivalent independently and keeps the two SVG clips distinct", () => {
	dispose = render(() => <EquivalentFocalLength />, document.body);
	flush();
	const [ focal, factor ] = document.querySelectorAll("output strong");
	const [ first, second ] = document.querySelectorAll("clipPath");

	expect(first.id).not.toBe(second.id);
	moveSlider(1, 50);
	moveSlider(2, 1.6);
	expect(focal.textContent).toBe("80 mm");
	expect(factor.textContent).toBe("5×");
	moveSlider(0, 2);
	moveSlider(3, 32);
	expect(focal.textContent).toBe("40 mm");
	expect(factor.textContent).toBe("2.5×");
});

test("fits all pairs of sensor formats in the image regardless of selection order", () => {
	dispose = render(() => <CropFactorComparison />, document.body);
	flush();
	const [ reference, compared ] = document.querySelectorAll("select");
	const svg = document.querySelector("svg");
	assert(svg);

	expect(reference.value).toBe("1");
	expect(compared.value).toBe("1");
	expect(compared.options).toHaveLength(10);

	for (const first of SENSORS) {
		select(reference, first.cf);

		for (const second of SENSORS) {
			select(compared, second.cf);
			const [ frame, guide ] = svg.querySelectorAll(":scope > rect");
			const [ , , width, height ] = (svg.getAttribute("viewBox") ?? "").split(" ").map(Number);

			expect(Number(guide.getAttribute("width"))).toBe(first.width);
			expect(Number(frame.getAttribute("width"))).toBe(second.width);
			expect(Number(guide.getAttribute("height"))).toBe(first.height);
			expect(Number(frame.getAttribute("height"))).toBe(second.height);
			expect(width).toBeGreaterThan(Math.max(first.width, second.width));
			expect(height).toBeGreaterThan(Math.max(first.height, second.height));
		}
	}
});
