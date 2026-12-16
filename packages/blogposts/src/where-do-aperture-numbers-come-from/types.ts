import type { WidgetProps } from "../shared";

export type { WidgetProps };

export interface FNumbersScaleProps extends WidgetProps {
	fstopFrom?: number;
	fstopTo?: number;
}

export interface FNumbersScaleIntermediateProps extends FNumbersScaleProps {
	step?: number;
}
