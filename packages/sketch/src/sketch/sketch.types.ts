export type { Renderer, SketchDefinition } from "../canvas/canvas.types";

import type { SketchDefinition } from "../canvas/canvas.types";

export type CreateSketch = () => SketchDefinition;
/** Compatibility helper for existing forms using createRenderSignal. */
export type SketchConstructor = () => CreateSketch;
