import { createMemo, createSignal, untrack } from "solid-js";

import { DEFAULT_MODEL } from "../consts";
import { parseColorString, toColorString } from "../lib";

import type { ColorModelHSL } from "../../../types";
import type { InputColorProps } from "../types";

export function createColorPicker(props: Pick<InputColorProps, "onChange" | "opaque" | "value">) {
	const current = createMemo(() => {
		const color = typeof props.value === "string" ? parseColorString(props.value) : props.value ?? DEFAULT_MODEL;

		return props.opaque ? {
			...color,
			o: 100
		} : color;
	});

	const copyCurrent = () => ({ ...current() });
	const [ draft, setDraft ] = createSignal(untrack(copyCurrent));

	function reset() {
		setDraft(copyCurrent());
	}

	function update(channels: Partial<ColorModelHSL>) {
		setDraft(color => ({
			...color,
			...channels
		}));
	}

	function commit() {
		const value = draft();
		props.onChange?.({
			value,
			valueAsString: toColorString(value)
		});
	}

	return {
		commit,
		current,
		draft,
		reset,
		update
	};
}
