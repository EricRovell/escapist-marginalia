import type { WidgetProps } from "../shared";
import type { NUMERALS } from "./consts";

export type { WidgetProps };

export interface NumeralsProps extends WidgetProps {
	system: keyof typeof NUMERALS;
}

export interface ExerciseSettings {
	from: number;
	max: number;
	min: number;
	to: number;
}
