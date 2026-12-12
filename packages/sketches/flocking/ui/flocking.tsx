import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { ModelProvider } from "../lib";
import { SketchForm } from "./flocking-form";
import { sketch } from "./flocking-render";

import type { FlockingProps } from "../types";

export function Flocking(props: FlockingProps) {
	const { getSketch, resetSketch } = createRenderSignal(sketch);

	return (
		<ModelProvider>
			<SketchProvider>
				<Sketch autoclear createSketch={getSketch()} />
				<SketchForm lang={props.lang} onReset={resetSketch} />
			</SketchProvider>
		</ModelProvider>
	);
}
