import { createSignal } from "solid-js";
import { InputRange } from "ui";
import { round } from "utils/math";

import { Widget } from "../../../shared";
import { CAMERA_PATH, translations } from "../../consts";
import { sensorSize } from "../../lib";
import { LensProjection } from "../lens-projection";

import type { WidgetProps } from "../../types";

import styles from "./fov-comparison.module.css";

export function FOVComparison(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ cropFactor, setCropFactor ] = createSignal(1);
	const dimensions = () => {
		const { height, width } = sensorSize(cropFactor());

		return `${round(width, 1)} × ${round(height, 1)} ${t().LENGTH_UNIT}`;
	};

	return (
		<Widget
			lang={props.lang}
			title={t().TITLE_FIELD_OF_VIEW_COMPARISON}
		>
			<div class={styles.views}>
				<div class={styles.camera}>
					<svg aria-hidden="true" viewBox="0 0 425 320">
						<path d={CAMERA_PATH} />
					</svg>
					<div class={styles.lens}>
						<LensProjection cropFactor={cropFactor()} lang={props.lang} />
					</div>
				</div>
				<div class={styles.capture}>
					<LensProjection
						captured
						cropFactor={cropFactor()}
						lang={props.lang}
					/>
				</div>
			</div>
			<div class={styles.controls}>
				<InputRange
					aria-valuetext={dimensions()}
					label={t().SIZE}
					max={3}
					min={1}
					onInput={event => setCropFactor(event.currentTarget.valueAsNumber)}
					step={0.1}
					value={cropFactor()}
				/>
				<output>{dimensions()}</output>
			</div>
		</Widget>
	);
}
