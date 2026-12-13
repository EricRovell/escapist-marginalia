export interface FrameInfo {
	/** Milliseconds since the previous active frame (at most 100 ms). */
	deltaTime: number;
	/** Active simulation time in milliseconds; excludes pauses. */
	elapsedTime: number;
	/** Zero-based draw index, reset when the renderer is replaced. */
	frame: number;
}

export interface RenderArguments extends FrameInfo {
	context: CanvasRenderingContext2D;
	height: number;
	width: number;
}

export interface CanvasRender extends Omit<RenderArguments, keyof FrameInfo> {
	autoclear: boolean;
	fps?: number;
	loop: boolean;
	pixelRatio: number;
}

export type Renderer = (args: RenderArguments) => void;
export type SetupRenderer = ((args: RenderArguments) => VoidFunction) | Renderer;

/**
 * Position and dimensions in the same logical pixels as draw().
*/
interface GesturePosition {
	height: number;
	width: number;
	x: number;
	y: number;
}

export interface CanvasDrag extends GesturePosition {
	dx: number;
	dy: number;
}

export interface CanvasZoom extends GesturePosition {
	/**
	 * Multiply the current zoom by this value. Values above one zoom in.
	*/
	factor: number;
}

export interface CanvasGestures {
	/**
	 * Primary drag, single touch or arrow keys.
	*/
	drag?: (movement: CanvasDrag) => void;
	/**
	 * Right or Shift drag and Shift + arrows. Also handles primary input without drag.
	*/
	pan?: (movement: CanvasDrag) => void;
	/**
	 * Home key.
	*/
	reset?: VoidFunction;
	/**
	 * Wheel, pinch or +/- keys.
	*/
	zoom?: (zoom: CanvasZoom) => void;
}

export interface SketchDefinition {
	/**
	 * Release resources created by the factory on reset or unmount.
	*/
	dispose?: VoidFunction;
	draw?: Renderer;
	/**
	 * Opt into canvas input and redraws while paused.
	*/
	gestures?: CanvasGestures;
	/**
	 * Handle a size change without reinitializing the simulation.
	*/
	resize?: Renderer;
	/**
	 * Return a cleanup function for resources owned by this setup.
	*/
	setup?: SetupRenderer;
}
