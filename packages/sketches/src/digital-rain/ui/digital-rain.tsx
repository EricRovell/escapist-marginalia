import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { translations } from "../consts";
import { ModelProvider } from "../lib";
import { SketchForm } from "./digital-rain-form";
import { sketch } from "./digital-rain-render";

import type { DigitalRainProps } from "../types";

export function DigitalRain(props: DigitalRainProps) {
	const { getSketch, resetSketch } = createRenderSignal(sketch);

	return (
		<ModelProvider>
			<SketchProvider>
				<Sketch
					aria-label={translations[props.lang ?? "en"].TITLE}
					createSketch={getSketch()}
					fps={12}
				/>
				<SketchForm lang={props.lang} onReset={resetSketch} />
			</SketchProvider>
		</ModelProvider>
	);
}
