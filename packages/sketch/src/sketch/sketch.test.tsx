// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { flush } from "solid-js";
import { afterEach, expect, test, vi } from "vitest";

import { Sketch } from "./sketch";
import { createModelContext } from "./sketch-model.context";

let dispose: undefined | VoidFunction;

afterEach(() => {
	dispose?.();
	dispose = undefined;
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

test("restores nested model defaults and removes keys added after mounting", () => {
	const defaults: { note?: string; points: number[] } = { points: [ 1, 2 ] };
	const { ModelProvider, useModel } = createModelContext(defaults);

	function Editor() {
		const { model, resetModel, setModel } = useModel();

		function edit() {
			setModel(draft => {
				draft.note = "edited";
				draft.points.push(3);
			});
		}

		return (
			<>
				<button onClick={edit}>Change</button>
				<button onClick={resetModel}>Reset</button>
				<output>{JSON.stringify(model)}</output>
			</>
		);
	}

	dispose = render(() => <ModelProvider><Editor /></ModelProvider>, document.body);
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
	vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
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
