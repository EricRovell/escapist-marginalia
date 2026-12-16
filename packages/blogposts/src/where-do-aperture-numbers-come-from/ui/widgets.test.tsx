// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, assert, expect, test } from "vitest";

import { Diaphragm, DiaphragmFNumber, FNumbersScale, FNumbersScaleIntermediate } from "./index";

let dispose: VoidFunction;

afterEach(() => {
	dispose();
});

function moveSlider(value: number) {
	const [ input ] = document.querySelectorAll<HTMLInputElement>("input[type=range]");
	input.valueAsNumber = value;
	input.dispatchEvent(new Event("input", { bubbles: true }));
	flush();

	return input;
}

function numbers() {
	return [ ...document.querySelectorAll("tr:first-child td") ].map(cell => cell.textContent);
}

test("keeps the full scale within the known camera markings as props change", () => {
	const [ start, setStart ] = createSignal(-1);
	dispose = render(() => <FNumbersScale fstopFrom={start()} fstopTo={13} />, document.body);
	flush();
	expect(numbers()).toHaveLength(13);
	setStart(11);
	flush();
	expect(numbers()).toStrictEqual([ "45", "64" ]);
});

test("cuts a transparent opening in each rim and updates the two irises independently", () => {
	dispose = render(() => (
		<>
			<Diaphragm />
			<DiaphragmFNumber lang="ru" />
		</>
	), document.body);
	flush();

	const [ manual, presets ] = document.querySelectorAll("svg");
	const opening = (svg: SVGSVGElement) => svg.querySelector("mask circle[fill='black']");
	const mask = opening(manual)?.parentElement;
	assert(mask);
	expect(manual.querySelectorAll(":scope > circle")).toHaveLength(1);
	expect(manual.querySelector(":scope > circle")?.getAttribute("mask")).toBe(`url(#${mask.id})`);
	expect(mask.id).not.toBe(opening(presets)?.parentElement?.id);
	expect(opening(manual)?.getAttribute("r")).toBe("16");
	expect(moveSlider(85).getAttribute("aria-valuetext")).toBe("85°");
	expect(opening(manual)?.getAttribute("r")).toBe("0");
	expect(opening(presets)?.getAttribute("r")).toBe("16");
	expect(manual.getAttribute("aria-label")).toBe("Diaphragm blade angle 85°");
	expect(presets.getAttribute("aria-label")).toBe("Диафрагменное число f/2.8");

	const [ last ] = document.querySelectorAll<HTMLInputElement>("input[value='11']");
	last.click();
	flush();
	expect(last.checked).toBe(true);
	expect(presets.getAttribute("aria-label")).toBe("Диафрагменное число f/11");
	expect(opening(presets)?.getAttribute("r")).toBe("4");
	expect(opening(manual)?.getAttribute("r")).toBe("0");
});

test("keeps the selected fraction while navigating to both scale limits", () => {
	dispose = render(() => <FNumbersScaleIntermediate />, document.body);
	flush();

	const [ previous, next ] = document.querySelectorAll("button");
	expect(numbers()).toStrictEqual([ "2.8", "3.2", "3.6", "4" ]);
	expect(moveSlider(7).getAttribute("aria-valuetext")).toBe("1 / 7");
	expect(numbers()).toHaveLength(8);
	expect(document.querySelectorAll("mfrac")).toHaveLength(6);

	for (let i = 0; i < 3; i++) {
		previous.click();
		flush();
	}

	expect(previous.disabled).toBe(true);
	expect(numbers()[0]).toBe("1");

	for (let i = 0; i < 11; i++) {
		next.click();
		flush();
	}

	expect(next.disabled).toBe(true);
	expect(numbers()).toHaveLength(8);
	moveSlider(1);
	expect(numbers()).toStrictEqual([ "45", "64" ]);
	expect(document.querySelectorAll("mfrac")).toHaveLength(0);
});
