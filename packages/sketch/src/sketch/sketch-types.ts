import type { CanvasProps } from "../canvas";
import type { CreateSketch } from "../runtime";
import type { SketchPlayer } from "../solid";

interface ViewProps extends Omit<CanvasProps, "controlsRef" | "dispose" | "draw" | "height" | "onReset" | "resize" | "resizeToContainer" | "setup" | "step" | "update" | "width"> {
	hideControls?: boolean;
	onReset?: VoidFunction;
}

export type SketchProps = (
	| { createSketch: CreateSketch; player?: never }
	| { createSketch?: never; player: SketchPlayer }
) & ViewProps;
