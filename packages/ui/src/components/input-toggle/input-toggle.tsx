import { omit } from "solid-js";

import type { JSX } from "@solidjs/web";

import type { Classes } from "../../types";

import styles from "./input-toggle.module.css";

export interface InputToggleProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "class"> {
	classes?: Classes<"input" | "label" | "root">;
	error?: boolean;
	label?: string;
}

export function InputToggle(props: InputToggleProps) {
	const rest = omit(props, "classes", "label", "error");

	return (
		<label class={[ styles.root, props.classes?.root ]}>
			<span class={[ styles.label, props.classes?.label ]}>
				{props.label}
			</span>
			<input
				class={[ styles.input, props.classes?.input ]}
				role="switch"
				type="checkbox"
				{...rest}
			/>
		</label>
	);
}
