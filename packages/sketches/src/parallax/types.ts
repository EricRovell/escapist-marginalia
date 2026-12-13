import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface ParallaxProps {
	lang?: keyof typeof translations;
}

export interface FormProps extends ParallaxProps {
	onReset: VoidFunction;
}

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
