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

export interface SketchDefinition {
	/** Release resources created by the factory on reset or unmount. */
	dispose?: VoidFunction;
	draw?: Renderer;
	/** Handle a size change without reinitializing the simulation. */
	resize?: Renderer;
	/** Return a cleanup function for resources owned by this setup. */
	setup?: SetupRenderer;
}
