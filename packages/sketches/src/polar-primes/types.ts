import type { SketchFormProps } from "sketch";
import type { ColorStringHSL } from "ui/types";

import type { translations } from "./consts";

export interface PolarPrimesProps {
	lang?: keyof typeof translations;
}

export type FormProps = PolarPrimesProps & SketchFormProps<Model>;

export interface Model {
	background: ColorStringHSL;
	color: ColorStringHSL;
	count: number;
	pointSize: number;
}

export interface View {
	panX: number;
	panY: number;
	zoom: number;
}
