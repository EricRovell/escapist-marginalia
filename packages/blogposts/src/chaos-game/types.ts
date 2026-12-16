import type { ChaosGameCanvasProps } from "sketches/chaos-game";

import type { WidgetProps } from "../shared";

export type { WidgetProps };

export interface ChaosGameProps extends WidgetProps {
	caption?: string;
	options?: ChaosGameCanvasProps["options"];
}

export interface ChaosGameStepsProps extends WidgetProps {
	factor?: boolean;
}
