import { InputRange } from "ui";

import { MAX_FOCAL_LENGTH, PHOTO_FOCAL_LENGTH, translations } from "../consts";

import type { SliderProps } from "../types";

export function FocalLengthSlider(props: SliderProps) {
	const t = () => translations[props.lang ?? "en"];

	return (
		<InputRange
			aria-valuetext={`${props.value} ${t().LENGTH_UNIT}`}
			label={`${t().FOCAL_LENGTH} (${t().LENGTH_UNIT})`}
			max={MAX_FOCAL_LENGTH}
			min={PHOTO_FOCAL_LENGTH}
			onInput={event => props.onInput(event.currentTarget.valueAsNumber)}
			output
			step={1}
			value={props.value}
		/>
	);
}
