import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { translations } from "../consts";
import { ModelProvider } from "../lib";
import { SketchForm } from "./geometric-hive-form";
import { sketch } from "./geometric-hive-render";

import type { GeometricHiveProps } from "../types";

export function GeometricHive(props: GeometricHiveProps) {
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
