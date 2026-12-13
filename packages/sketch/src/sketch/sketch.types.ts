import type { SketchDefinition } from "../canvas/canvas.types";

export type CreateSketch = () => SketchDefinition;
/** Compatibility helper for existing forms using createRenderSignal. */
export type SketchConstructor = () => CreateSketch;
