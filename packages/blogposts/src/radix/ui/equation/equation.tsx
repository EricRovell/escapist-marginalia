import { Show } from "solid-js";

import type { Radix } from "@ericrovell/radix";

import { formatNumeral } from "../../lib";

import styles from "./equation.module.css";

interface EquationProps {
	base?: number;
	operator?: "→" | "=" | "≠";
	result?: number | string;
	value: Radix;
}

export function Equation(props: EquationProps) {
	return (
		<output class={styles.equation}>
			<span>
				{formatNumeral(props.value)}<sub>{props.value.radix}</sub>
			</span>
			<Show when={props.base}>
				{props.operator ?? "→"}
				<span>{props.result ?? "?"}<sub>{props.base}</sub></span>
			</Show>
		</output>
	);
}
