import type { SketchFormProps } from "sketch";
import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface ParallaxProps {
	lang?: keyof typeof translations;
}

export type FormProps = ParallaxProps & SketchFormProps<Model>;

export interface Model {
	background: ColorStringHSL;
	color: ColorStringHSL;
	diameter: number;
	dots: number;
	layers: number;
	size: number;
	spacing: number;
	speed: number;
}

export interface View {
	panX: number;
	panY: number;
	pitch: number;
	yaw: number;
	zoom: number;
}
