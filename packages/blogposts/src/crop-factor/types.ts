import type { WidgetProps } from "../shared";

export type { WidgetProps };

export interface SliderProps extends WidgetProps {
	onInput: (value: number) => void;
	value: number;
}

export interface SensorFormat {
	cf: number;
	height: number;
	name: string;
	usage?: string;
	width: number;
}

export interface CropFactorComparisonProps extends WidgetProps {
	imageSrc?: string;
}
