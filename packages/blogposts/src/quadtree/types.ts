import type { WidgetProps } from "../shared";

export type { WidgetProps };

export interface ComparingObjectsProps extends WidgetProps {
	closest?: boolean;
}

export interface QuadTreeDepthProps extends WidgetProps {
	depth?: number;
}
