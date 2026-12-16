import type { Classes, ColorModelHSL, ColorStringHSL } from "../../types";
import type { translations } from "./consts";

export type ColorLabels = (typeof translations)[keyof typeof translations];

export interface InputChangeHandlerValue {
	value: ColorModelHSL;
	valueAsString: ColorStringHSL;
}

export interface InputColorProps {
	classes?: Classes<"input" | "label" | "root" | "swatch">;
	disabled?: boolean;
	label: string;
	lang?: keyof typeof translations;
	onChange?: (value: InputChangeHandlerValue) => void;
	opaque?: boolean;
	value?: ColorModelHSL | ColorStringHSL;
}
