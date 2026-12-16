import { omit } from "solid-js";
import { Button } from "ui";

import type { JSX } from "@solidjs/web";

import styles from "./form.module.css";

export interface SketchFormProps<Params> {
	onChange: (changes: Partial<Params>) => void;
	onReset: VoidFunction;
	params: Readonly<Params>;
}

interface FieldsetProps extends JSX.FieldsetHTMLAttributes<HTMLFieldSetElement> {
	legend: string;
}

export function Fieldset(props: FieldsetProps) {
	const rest = omit(props, "children", "class", "legend");

	return (
		<fieldset
			class={[ styles.fieldset, props.class ]}
			{...rest}
		>
			<legend class={styles.legend}>
				{props.legend}
			</legend>
			{props.children}
		</fieldset>
	);
}

interface FormProps extends JSX.FormHTMLAttributes<HTMLFormElement> {
	onReset?: VoidFunction;
	resetLabel?: string;
}

export function Form(props: FormProps) {
	const rest = omit(props, "children", "class", "onReset", "resetLabel");

	return (
		<form class={[ styles.form, props.class ]} {...rest}>
			{props.children}
			<Button
				appearance="outline"
				onClick={props.onReset}
				variant="neutral"
				wide
			>
				{props.resetLabel ?? "Reset"}
			</Button>
		</form>
	);
}
