import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { translations } from "../consts";
import { ModelProvider } from "../lib";
import { SketchForm } from "./chaos-game-form";
import { sketch } from "./chaos-game-render";

import type { ChaosGameProps } from "../types";

export function ChaosGame(props: ChaosGameProps) {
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
