import { For } from "solid-js";

import { SENSORS, translations } from "../../consts";

import type { SensorFormat, WidgetProps } from "../../types";

import styles from "./sensor-select.module.css";

interface SensorSelectProps extends WidgetProps {
	onChange: (sensor: SensorFormat) => void;
	reference?: boolean;
	sensor: SensorFormat;
}

export function SensorSelect(props: SensorSelectProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<label class={styles.choice}>
			<span
				class={props.reference ? styles.reference : styles.compared}
			>
				{props.reference ? t().REFERENCE : t().COMPARABLE}
			</span>
			<select
				name={props.reference ? "crop-factor-reference" : "crop-factor-compared"}
				onChange={event => props.onChange(SENSORS[event.currentTarget.selectedIndex])}
			>
				<For each={SENSORS}>
					{sensor => (
						<option
							selected={sensor.cf === props.sensor.cf}
							value={String(sensor.cf)}
						>
							{sensor.name}
						</option>
					)}
				</For>
			</select>
			<span class={styles.dimensions}>
				{props.sensor.width} × {props.sensor.height} {t().LENGTH_UNIT}
				<strong>{props.sensor.cf}×</strong>
			</span>
		</label>
	);
}
