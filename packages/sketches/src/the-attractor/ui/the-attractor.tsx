import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { translations } from "../consts";
import { ModelProvider } from "../lib";
import { SketchForm } from "./the-attractor-form";
import { sketch } from "./the-attractor-render";

import type { TheAttractorProps } from "../types";

export function TheAttractor(props: TheAttractorProps) {
	const { getSketch, resetSketch } = createRenderSignal(sketch);

	return (
		<ModelProvider>
			<SketchProvider>
				<Sketch
					aria-label={translations[props.lang ?? "en"].TITLE}
					createSketch={getSketch()}
				/>
				<SketchForm lang={props.lang} onReset={resetSketch} />
			</SketchProvider>
		</ModelProvider>
	);
}
