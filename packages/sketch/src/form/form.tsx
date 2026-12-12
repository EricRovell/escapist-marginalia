import { type JSX, splitProps } from "solid-js";
import { Button } from "ui";
import { classnames } from "utils";

import styles from "./form.module.css";

interface FieldsetProps extends JSX.FieldsetHTMLAttributes<HTMLFieldSetElement> {
	legend: string;
}

export function Fieldset(allProps: FieldsetProps) {
	const [ props, rest ] = splitProps(allProps, [ "children", "class", "legend" ]);

	return (
		<fieldset class={classnames(styles.fieldset, props.class)} {...rest}>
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

export function Form(allProps: FormProps) {
	const [ props, rest ] = splitProps(allProps, [ "children", "class", "onReset", "resetLabel" ]);

	return (
		<form class={classnames(styles.form, props.class)} {...rest}>
			{props.children}
			<Button appearance="outline" onClick={props.onReset} variant="neutral" wide>
				{props.resetLabel ?? "Reset"}
			</Button>
		</form>
	);
}
