import { createSignal } from "solid-js";
import { InputRange } from "ui";

import { CLOSED_ANGLE, OPEN_ANGLE, translations } from "../../consts";
import { Iris } from "../iris/iris";
import { Widget } from "../widget/widget";

import type { WidgetProps } from "../../types";

import styles from "./diaphragm.module.css";

export function Diaphragm(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ angle, setAngle ] = createSignal(OPEN_ANGLE);

	return (
		<Widget lang={props.lang} title={t().TITLE_DIAPHRAGM}>
			<Iris
				angle={angle()}
				label={`${t().DIAPHRAGM_ANGLE} ${angle()}°`}
			/>
			<InputRange
				aria-valuetext={`${angle()}°`}
				classes={{
					output: styles.degrees,
					root: styles.controls
				}}
				label={t().DIAPHRAGM_ANGLE}
				max={CLOSED_ANGLE}
				min={OPEN_ANGLE}
				onInput={event => setAngle(event.currentTarget.valueAsNumber)}
				output
				step={1}
				value={angle()}
			/>
		</Widget>
	);
}
