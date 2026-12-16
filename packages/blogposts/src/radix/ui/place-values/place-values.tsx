import { createMemo, For } from "solid-js";

import type { Radix } from "@ericrovell/radix";

import styles from "./place-values.module.css";

interface PlaceValuesProps {
	showPower: boolean;
	showZeros?: boolean;
	value: Radix;
}

export function PlaceValues(props: PlaceValuesProps) {
	const ranks = createMemo(() => [ ...props.value ].reverse()
		.filter(([ digit ]) => props.showZeros === true || digit !== 0 || props.value.decimal === 0));

	return (
		<div class={styles.terms}>
			<For each={ranks()}>
				{([ digit, power ], index) => (
					<span
						class={digit === 0 && props.value.decimal !== 0 ? styles.zero : undefined}
					>
						{index() > 0 && "+ "}
						<b>{digit}</b> × {props.showPower
							? <>{props.value.radix}<sup>{power}</sup></>
							: props.value.radix ** power}
					</span>
				)}
			</For>
		</div>
	);
}
