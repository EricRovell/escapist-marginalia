import type { SketchFormProps } from "sketch";
import type { ColorStringHSL } from "ui/types";

import type { CHARACTER_SETS, translations } from "./consts";

export type CharType = (typeof CHARACTER_SETS)[number]["type"];

export interface DigitalRainProps {
	lang?: keyof typeof translations;
}

export type FormProps = DigitalRainProps & SketchFormProps<Model>;

export interface Model extends RainOptions {
	background: ColorStringHSL;
}

export interface RainOptions {
	chars: CharType[];
	color: ColorStringHSL;
	depth: number;
	distributed: boolean;
	random_colors: boolean;
	scale: number;
}
