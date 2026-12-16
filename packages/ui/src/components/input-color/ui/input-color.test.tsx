// @vitest-environment jsdom

import { render } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, assert, expect, test, vi } from "vitest";

import { InputColor } from "../index";

import type { InputColorProps } from "../types";

let dispose: VoidFunction;

afterEach(() => {
	dispose();
});

function mount(props: Partial<InputColorProps> = {}) {
	const [ value, setValue ] = createSignal(props.value);
	const onChange = vi.fn();
	dispose = render(() => <InputColor
		label="Color"
		{...props}
		onChange={onChange}
		value={value()}
	/>, document.body);
	flush();

	const picker = document.querySelector("fieldset");
	const area = document.querySelector<HTMLDivElement>("[role=slider]");
	const swatch = document.querySelector("button");
	assert(picker && area && swatch);
	expect(swatch.getAttribute("popovertarget")).toBe(picker.id);
	const [ select, cancel ] = picker.querySelectorAll("button");
	const ranges = picker.querySelectorAll<HTMLInputElement>("input[type=range]");
	const preview = () => picker.style.getPropertyValue("--color");

	// jsdom does not implement native popovers.
	const hide = vi.fn();
	picker.hidePopover = hide;

	function open() {
		picker?.dispatchEvent(Object.assign(new Event("beforetoggle"), { newState: "open" }));
		flush();
	}

	return {
		area,
		cancel,
		hide,
		onChange,
		open,
		preview,
		ranges,
		select,
		setValue,
		swatch
	};
}

function edit(input: HTMLInputElement, value: number) {
	input.valueAsNumber = value;
	input.dispatchEvent(new Event("input", { bubbles: true }));
	flush();
}

test("keeps the current color on the left while the new swatch tracks edits", () => {
	const { ranges } = mount({ value: "hsl(237deg 50% 60% / 40%)" });
	const [ current, next ] = document.querySelectorAll("header [role=img]");
	expect(current.nextElementSibling?.getAttribute("aria-hidden")).toBe("true");
	expect(next.getAttribute("aria-label")).toBe("New color hsl(237deg 50% 60% / 40%)");
	edit(ranges[0], 120);
	edit(ranges[1], 70);
	expect(current.getAttribute("aria-label")).toBe("Current color hsl(237deg 50% 60% / 40%)");
	expect(next.getAttribute("aria-label")).toBe("New color hsl(120deg 50% 60% / 70%)");
});

test("previews changes while dragging and commits HSL and opacity on Select", () => {
	const { area, hide, onChange, preview, ranges, select } = mount({ value: "hsl(237deg 50% 60% / 40%)" });
	expect(document.querySelector("input[type=number]")).toBeNull();
	expect(ranges).toHaveLength(2);
	expect(area.getAttribute("aria-valuenow")).toBe("50");
	const captured = new Set<number>();
	area.setPointerCapture = id => captured.add(id);
	area.hasPointerCapture = id => captured.has(id);
	area.getBoundingClientRect = () => new DOMRect(10, 20, 200, 100);
	const pointer = (type: string, clientX: number, clientY: number) => {
		area.dispatchEvent(new PointerEvent(type, {
			bubbles: true,
			clientX,
			clientY,
			isPrimary: true,
			pointerId: 1,
			pointerType: "touch"
		}));
		flush();
	};

	pointer("pointermove", 0, 0);
	expect(preview()).toBe("hsl(237deg 50% 60% / 40%)");
	pointer("pointerdown", 110, 70);
	expect(preview()).toBe("hsl(237deg 33.33% 37.5% / 40%)");
	pointer("pointermove", 300, 0);
	edit(ranges[0], 120);
	edit(ranges[1], 0);
	expect(onChange).not.toHaveBeenCalled();
	select.click();
	flush();
	expect(onChange).toHaveBeenCalledExactlyOnceWith({
		value: {
			h: 120,
			l: 50,
			o: 0,
			s: 100
		},
		valueAsString: "hsl(120deg 100% 50% / 0%)"
	});
	expect(hide).toHaveBeenCalledOnce();
});

test("discards edits on cancel and reads the latest value on each open", () => {
	const { cancel, onChange, open, preview, ranges, select, setValue } = mount({ value: "hsl(230.4deg 52% 30.4% / 19.6%)" });
	edit(ranges[0], 120);
	cancel.click();
	flush();
	expect(onChange).not.toHaveBeenCalled();
	open();
	expect(preview()).toBe("hsl(230.4deg 52% 30.4% / 19.6%)");
	edit(ranges[1], 75);
	select.click();
	flush();
	expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ valueAsString: "hsl(230.4deg 52% 30.4% / 75%)" }));
	setValue("hsl(175deg 0% 50%)");
	flush();
	open();
	expect(preview()).toBe("hsl(175deg 0% 50% / 100%)");
});

test("keeps the hue at black and supports moving the marker with the keyboard", () => {
	const { area, onChange, ranges, select } = mount({
		lang: "ru",
		opaque: true,
		value: {
			h: 190,
			l: 0,
			o: 40,
			s: 0
		}
	});
	expect(ranges).toHaveLength(1);
	expect(area.getAttribute("aria-label")).toBe("Насыщенность и яркость");

	for (const key of [ "End", "ArrowUp" ]) {
		area.dispatchEvent(new KeyboardEvent("keydown", {
			bubbles: true,
			key,
			shiftKey: true
		}));
		flush();
	}

	select.click();
	flush();
	expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ valueAsString: "hsl(190deg 100% 5% / 100%)" }));
});

test("keeps the swatch disabled", () => {
	const { swatch } = mount({ disabled: true });
	expect(swatch.disabled).toBe(true);
});

test("applies the slider selection with Enter without submitting the surrounding form", () => {
	const { onChange, ranges } = mount();
	edit(ranges[0], 210);
	edit(ranges[1], 25);
	const enter = new KeyboardEvent("keydown", {
		bubbles: true,
		cancelable: true,
		key: "Enter"
	});
	ranges[1].dispatchEvent(enter);
	flush();
	expect(enter.defaultPrevented).toBe(true);
	expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ valueAsString: "hsl(210deg 50% 50% / 25%)" }));
});
