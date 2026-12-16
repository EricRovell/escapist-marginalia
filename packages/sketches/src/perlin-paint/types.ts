import type { SketchFormProps } from "sketch";

import type { translations } from "./consts";

export interface PerlinPaintProps {
	lang?: keyof typeof translations;
}

export type FormProps = PerlinPaintProps & SketchFormProps<Model>;

export interface Model {
	growth: number;
	lightness: number;
	limit: number;
	maxDiameter: number;
	minDiameter: number;
	opacity: number;
	rate: number;
	saturation: number;
	scale: number;
	speed: number;
}
