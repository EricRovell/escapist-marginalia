// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, assert, expect, test } from "vitest";

import { DecimalConversionStages, DisassemblingNumber, Exercise, NumberIntoDecimal, Numerals, RomanNumerals } from "./index";

let dispose: VoidFunction;

afterEach(() => {
	dispose();
});

function input(index: number, value: string) {
	const field = document.querySelectorAll("input")[index];
	field.value = value;
	field.dispatchEvent(new Event("input", { bubbles: true }));
	flush();
}

function click(label: string) {
	const button = [ ...document.querySelectorAll("button") ].find(item => item.textContent === label);
	assert(button);
	button.focus();
	button.click();
	flush();
}

function content(selector: string) {
	return document.querySelector(selector)?.textContent;
}

test("pairs historical numerals with their values, including cuneiform zero", () => {
	dispose = render(() => (
		<>
			<Numerals system="egyptian" />
			<Numerals system="cuneiform" />
			<Numerals system="cuneiform-zero" />
		</>
	), document.body);
	flush();

	const cells = [ ...document.querySelectorAll("li") ];
	expect(cells).toHaveLength(10);
	expect(cells.map(cell => cell.lastChild?.textContent)).toStrictEqual([
		"1", "10", "100", "1000", "10000", "100000", "1000000", "1", "10", "0"
	]);
	expect(cells[9].firstChild?.textContent).toBe(String.fromCodePoint(74826));
});

test("converts Roman numerals and recovers after an out-of-range value", () => {
	dispose = render(() => <RomanNumerals lang="ru" />, document.body);
	flush();
	input(0, "4000");
	expect(content("output")).toBe("N");
	expect(content("[role=alert]")).toContain("Значение");
	input(0, "1994");
	expect(content("output")).toBe("MCMXCIV");
	expect(content("[role=alert]")).toBeUndefined();
});

test("decomposes decimal input into the selected base and toggles its powers", () => {
	dispose = render(() => <DisassemblingNumber />, document.body);
	flush();
	input(0, "13");
	input(1, "2");
	expect(document.querySelector("output span")?.firstChild?.textContent).toBe("1101");
	expect(content("output sub")).toBe("2");
	expect(document.body.textContent).toContain("1 × 8");
	document.querySelector<HTMLInputElement>("[role=switch]")?.click();
	flush();
	expect([ ...document.querySelectorAll("sup") ].map(node => node.textContent)).toStrictEqual([ "3", "2", "0" ]);
	input(1, "1");
	expect(content("[role=alert]")).toContain("64");
	expect(content("output")).toBeUndefined();
});

test("retains zero digits in the table while showing only the subtraction steps", () => {
	dispose = render(() => <DecimalConversionStages />, document.body);
	flush();
	expect(content("tbody")).toBe("1100101");
	expect(document.querySelectorAll("li")).toHaveLength(4);
	input(0, "0");
	expect(content("tbody")).toBe("0");
	expect(document.querySelectorAll("li")).toHaveLength(0);
});

test("converts letters to decimal and validates digits against the input base", () => {
	dispose = render(() => <NumberIntoDecimal />, document.body);
	flush();
	input(0, "ff");
	expect(content("[role=alert]")).toBeDefined();
	input(1, "16");
	expect(document.querySelector("output span:last-child")?.firstChild?.textContent).toBe("255");
	expect(content("output span:last-child sub")).toBe("10");
	input(0, "FFFFF");
	expect(content("[role=alert]")).toContain("100000");
});

test("supports retries and both keyboards, then clears the challenge on restart", () => {
	dispose = render(() => <Exercise />, document.body);
	flush();
	input(0, "256");
	click("Begin");
	expect(content("[role=alert]")).toContain("minimum");
	input(0, "255");
	input(3, "16");
	click("Begin");
	const answer = document.querySelector<HTMLInputElement>("input[readonly]");
	assert(answer);
	const press = (key: string) => {
		answer.dispatchEvent(new KeyboardEvent("keydown", {
			bubbles: true,
			key
		}));
		flush();
	};

	click("A");
	click("Check");
	expect(content("[role=status]")).toContain("incorrect");
	press("Backspace");
	press("g");
	expect(answer.value).toBe("");
	click("1");
	press("Delete");
	press("f");
	click("F");
	press("Enter");
	expect(content("[role=status]")).toContain("correct!");
	expect(answer.value).toBe("FF");
	click("Another Number");
	expect(document.activeElement).toBe(answer);
	expect(answer.value).toBe("");
	expect(content("output")).toContain("?");
	click("New Exercise");
	expect(content("button")).toBe("Begin");
});
