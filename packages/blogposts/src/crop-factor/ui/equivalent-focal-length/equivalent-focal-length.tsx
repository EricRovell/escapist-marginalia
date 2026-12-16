import { createSignal } from "solid-js";

import { Widget } from "../../../shared";
import { PHOTO_FOCAL_LENGTH, translations } from "../../consts";
import { equivalentCropFactor, equivalentFocalLength } from "../../lib";
import { CropFactorSlider } from "../crop-factor-slider";
import { FocalLengthSlider } from "../focal-length-slider";
import { LensProjection } from "../lens-projection";

import type { WidgetProps } from "../../types";

import styles from "./equivalent-focal-length.module.css";

export function EquivalentFocalLength(props: WidgetProps) {
	const t = () => translations[props.lang ?? "en"];
	const [ focalLength, setFocalLength ] = createSignal(PHOTO_FOCAL_LENGTH);
	const [ cropFactor, setCropFactor ] = createSignal(1);
	const [ targetFocalLength, setTargetFocalLength ] = createSignal(PHOTO_FOCAL_LENGTH);
	const [ targetCrop, setTargetCrop ] = createSignal(1);

	return (
		<Widget
			lang={props.lang}
			title={t().TITLE_EQUIVALENT_FOCAL_LENGTH}
			wide
		>
			<div class={styles.views}>
				<figure>
					<LensProjection
						cropFactor={cropFactor()}
						focalLength={focalLength()}
						lang={props.lang}
					/>
					<figcaption>{t().IMAGE_CIRCLE}</figcaption>
				</figure>
				<figure>
					<LensProjection
						captured
						cropFactor={cropFactor()}
						focalLength={focalLength()}
						lang={props.lang}
					/>
					<figcaption>{t().CAPTURED_IMAGE}</figcaption>
				</figure>
			</div>
			<div class={styles.controls}>
				<fieldset>
					<legend>{t().FOCAL_LENGTH_EQ}</legend>
					<output>
						{t().FOCAL_LENGTH}
						<strong>
							{equivalentFocalLength(focalLength(), cropFactor(), targetCrop())} {t().LENGTH_UNIT}
						</strong>
					</output>
					<CropFactorSlider
						lang={props.lang}
						max={4}
						onInput={setTargetCrop}
						value={targetCrop()}
					/>
				</fieldset>
				<span aria-hidden="true">=</span>
				<fieldset>
					<legend>{t().PARAMETERS}</legend>
					<FocalLengthSlider
						lang={props.lang}
						onInput={setFocalLength}
						value={focalLength()}
					/>
					<CropFactorSlider
						lang={props.lang}
						max={4}
						onInput={setCropFactor}
						value={cropFactor()}
					/>
				</fieldset>
				<span aria-hidden="true">=</span>
				<fieldset>
					<legend>{t().CROP_FACTOR_EQ}</legend>
					<output>
						{t().CROP_FACTOR}
						<strong>
							{equivalentCropFactor(focalLength(), cropFactor(), targetFocalLength())}×
						</strong>
					</output>
					<FocalLengthSlider
						lang={props.lang}
						onInput={setTargetFocalLength}
						value={targetFocalLength()}
					/>
				</fieldset>
			</div>
		</Widget>
	);
}
