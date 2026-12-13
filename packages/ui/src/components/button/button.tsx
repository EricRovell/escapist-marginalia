import { dynamic } from "@solidjs/web";
import { merge, omit } from "solid-js";

import type { JSX } from "@solidjs/web";

import { setAttr } from "../../utils";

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
	const props = merge(DEFAULT_PROPS, allProps);
	const rest = omit(props, "appearance",
		"as",
		"children",
		"class",
		"icon",
		"pending",
		"variant",
		"wide"
	);

	const ButtonElement = dynamic(() => props.as ?? "button");

	return (
		<ButtonElement
			aria-busy={props.pending ? "true" : undefined}
			class={[ styles.button, props.class ]}
			data-appearance={props.appearance}
			data-icon={setAttr(props.icon)}
			data-pending={setAttr(props.pending)}
			data-variant={props.variant}
			data-wide={setAttr(props.wide)}
			type={props.as === "a" ? undefined : "button"}
			{...rest}
		>
			{props.children}
		</ButtonElement>
	);
}
