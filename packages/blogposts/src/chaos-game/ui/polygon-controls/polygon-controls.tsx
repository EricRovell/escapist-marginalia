import { InputRange } from "ui";

import type { ParentProps } from "solid-js";

import { translations } from "../../consts";

import type { WidgetProps } from "../../types";

import styles from "./polygon-controls.module.css";

interface PolygonControlsProps extends ParentProps<WidgetProps> {
	max?: number;
	onChange: (sides: number) => void;
	sides: number;
}

export function PolygonControls(props: PolygonControlsProps) {
	return (
		<div class={styles.controls}>
			<InputRange
				label={translations[props.lang ?? "en"].NUMBER_OF_SIDES}
				max={props.max ?? 9}
				min={3}
				onInput={event => props.onChange(event.currentTarget.valueAsNumber)}
				output
				step={1}
				value={props.sides}
			/>
			{props.children}
		</div>
	);
}
