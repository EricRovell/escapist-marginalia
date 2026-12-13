import { merge, omit } from "solid-js";

import type { JSX } from "@solidjs/web";

import { setAttr } from "../../utils";

import type { Classes } from "../../types";

import styles from "./input-range.module.css";

export interface InputRangeProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class"> {
	classes?: Classes<"input" | "label" | "output" | "root">;
	error?: boolean;
	label?: string;
	output?: boolean;
}

export function InputRange(allProps: InputRangeProps) {
	const props = merge({
		max: 1,
		min: 0,
		step: 0.01,
		value: 0.5
	}, allProps);

	const rest = omit(props, "classes", "label", "error", "output", "value");

	return (
		<label class={[ styles.root, props.classes?.root ]}>
			<span class={[ styles.label, props.classes?.label ]}>
				{props.label}
			</span>
			<output
				class={[ styles.output, props.classes?.output ]}
				data-visible={setAttr(props.output)}
			>
				{props.value}
			</output>
			<input
				aria-label={props.label}
				class={[ styles.input, props.classes?.input ]}
				type="range"
				{...rest}
				value={props.value}
			/>
		</label>
	);
}
