import { createMemo, createSignal } from "solid-js";

import { Widget } from "../../../shared";
import { FULL_FRAME, translations } from "../../consts";
import { ProjectedPhoto } from "../projected-photo/projected-photo";
import { SensorSelect } from "../sensor-select/sensor-select";

import type { CropFactorComparisonProps, SensorFormat } from "../../types";

import styles from "./crop-factor-comparison.module.css";

export function CropFactorComparison(props: CropFactorComparisonProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ reference, setReference ] = createSignal<SensorFormat>(FULL_FRAME);
	const [ compared, setCompared ] = createSignal<SensorFormat>(FULL_FRAME);
	const view = createMemo(() => {
		const width = Math.max(reference().width, compared().width, 1.5 * reference().height, 1.5 * compared().height) * 1.08;

		return {
			height: width / 1.5,
			width
		};
	});

	return (
		<Widget
			lang={props.lang}
			title={t().TITLE_CROP_FACTOR_COMPARISON}
		>
			<div class={styles.preview}>
				<ProjectedPhoto
					imageSrc={props.imageSrc}
					imageWidth={view().width}
					label={`${reference().name} / ${compared().name}`}
					reference={reference()}
					sensor={compared()}
					view={view()}
				/>
			</div>
			<div class={styles.controls}>
				<SensorSelect
					lang={props.lang}
					onChange={setReference}
					reference
					sensor={reference()}
				/>
				<SensorSelect
					lang={props.lang}
					onChange={setCompared}
					sensor={compared()}
				/>
			</div>
		</Widget>
	);
}
