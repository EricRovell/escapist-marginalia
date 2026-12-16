// @vitest-environment jsdom

import { createRoot, createSignal, flush } from "solid-js";
import { expect, test } from "vitest";

import { createColorPicker } from "./index";

import type { InputChangeHandlerValue, InputColorProps } from "../types";

test("keeps the draft separate from the controlled color until reset", () => {
	const changes: InputChangeHandlerValue[] = [];
	const [ value, setValue ] = createSignal<InputColorProps["value"]>("hsl(35deg 16% 85%)");
	const { dispose, model } = createRoot(dispose => ({
		dispose,
		model: createColorPicker({
			onChange: change => changes.push(change),
			get value() {
				return value();
			}
		})
	}));

	try {
		flush();
		model.update({ o: 25 });
		flush();
		expect(model.current().o).toBe(100);
		expect(changes).toHaveLength(0);

		setValue("hsl(120deg 100% 50%)");
		flush();
		expect(model.current().h).toBe(120);
		expect(model.draft().h).toBe(35);

		model.commit();
		expect(changes[0].valueAsString).toBe("hsl(35deg 16% 85% / 25%)");
		model.reset();
		flush();
		expect(model.draft()).toStrictEqual(model.current());
		expect(changes[0].value.o).toBe(25);
	} finally {
		dispose();
	}
});
