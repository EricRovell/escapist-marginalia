import { mergeProps, splitProps } from "solid-js";
import { Dynamic } from "solid-js/web";

import type { JSX } from "solid-js";

import { classnames, setAttr } from "../../utils";

import type { Appearance, Variant } from "../../types";

import styles from "./button.module.css";

interface ButtonSharedProps {
	appearance?: Appearance;
	icon?: boolean;
	pending?: boolean;
	variant?: Variant;
	wide?: boolean;
}

export type ButtonProps = (
	| ({ as: "a" } & JSX.AnchorHTMLAttributes<HTMLAnchorElement>)
	| ({ as?: "button" } & JSX.ButtonHTMLAttributes<HTMLButtonElement>)
) & ButtonSharedProps;

const DEFAULT_PROPS: ButtonSharedProps = {
	appearance: "fill",
	variant: "accent"
};

export function Button(allProps: ButtonProps) {
	const mergedProps = mergeProps(DEFAULT_PROPS, allProps);
	const [ props, rest ] = splitProps(mergedProps, [
		"appearance",
		"as",
		"children",
		"class",
		"icon",
		"pending",
		"variant",
		"wide"
	]);

	return (
		<Dynamic
			aria-busy={props.pending}
			class={classnames(styles.button, props.class)}
			component={props.as ?? "button"}
			data-appearance={props.appearance}
			data-icon={setAttr(props.icon)}
			data-pending={setAttr(props.pending)}
			data-variant={props.variant}
			data-wide={setAttr(props.wide)}
			type={props.as === "a" ? undefined : "button"}
			{...rest}
		>
			{props.children}
		</Dynamic>
	);
}
