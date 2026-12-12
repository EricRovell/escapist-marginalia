import type { ColorStringHSL } from "ui/types";

import type { CHARACTER_SETS, translations } from "./consts";

export type CharType = (typeof CHARACTER_SETS)[number]["type"];

export interface DigitalRainProps {
	lang?: keyof typeof translations;
}

export interface FormProps extends DigitalRainProps {
	onReset: VoidFunction;
}

export interface Model {
	background: ColorStringHSL;
	chars: CharType[];
	color: ColorStringHSL;
	depth: number;
	distributed: boolean;
	random_colors: boolean;
	scale: number;
}
