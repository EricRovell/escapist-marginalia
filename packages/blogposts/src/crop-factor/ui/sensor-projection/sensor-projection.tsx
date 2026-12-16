import { createSignal } from "solid-js";

import { Widget } from "../../../shared";
import { PHOTO_FOCAL_LENGTH, translations } from "../../consts";
import { CropFactorSlider } from "../crop-factor-slider";
import { FocalLengthSlider } from "../focal-length-slider";
import { LensProjection } from "../lens-projection";
import { RayDiagram } from "../ray-diagram/ray-diagram";

import type { WidgetProps } from "../../types";

import styles from "./sensor-projection.module.css";

export function SensorProjection(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ focalLength, setFocalLength ] = createSignal(PHOTO_FOCAL_LENGTH);
	const [ cropFactor, setCropFactor ] = createSignal(1);

	return (
		<Widget
			lang={props.lang}
			title={t().TITLE_SENSOR_PROJECTION}
			wide
		>
			<div class={styles.views}>
				<RayDiagram
					cropFactor={cropFactor()}
					focalLength={focalLength()}
					lang={props.lang}
				/>
				<div class={styles.lens}>
					<LensProjection
						cropFactor={cropFactor()}
						focalLength={focalLength()}
						lang={props.lang}
					/>
				</div>
			</div>
			<div class={styles.controls}>
				<FocalLengthSlider
					lang={props.lang}
					onInput={setFocalLength}
					value={focalLength()}
				/>
				<CropFactorSlider
					lang={props.lang}
					max={6}
					onInput={setCropFactor}
					value={cropFactor()}
				/>
			</div>
		</Widget>
	);
}
