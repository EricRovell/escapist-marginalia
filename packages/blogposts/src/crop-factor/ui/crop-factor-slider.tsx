import { InputRange } from "ui";

import { translations } from "../consts";

import type { SliderProps } from "../types";

interface CropFactorSliderProps extends SliderProps {
	max: number;
}

export function CropFactorSlider(props: CropFactorSliderProps) {
	return (
		<InputRange
			label={translations[props.lang ?? "en"].CROP_FACTOR}
			max={props.max}
			min={1}
			onInput={event => props.onInput(event.currentTarget.valueAsNumber)}
			output
			step={0.1}
			value={props.value}
		/>
	);
}
