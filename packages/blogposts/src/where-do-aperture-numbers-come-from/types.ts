import type { translations } from "./consts";

export interface WidgetProps {
	lang?: keyof typeof translations;
}

export interface FNumbersScaleProps extends WidgetProps {
	fstopFrom?: number;
	fstopTo?: number;
}

export interface FNumbersScaleIntermediateProps extends FNumbersScaleProps {
	step?: number;
}
