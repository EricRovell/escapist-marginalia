import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { translations } from "../consts";
import { ModelProvider } from "../lib";
import { SketchForm } from "./perlin-paint-form";
import { sketch } from "./perlin-paint-render";

import type { PerlinPaintProps } from "../types";

export function PerlinPaint(props: PerlinPaintProps) {
	const { getSketch, resetSketch } = createRenderSignal(sketch);
	const t = () => translations[props.lang ?? "en"];

	return (
		<ModelProvider>
			<SketchProvider>
				<Sketch
					aria-description={t().PAINT}
					aria-label={t().TITLE}
					createSketch={getSketch()}
					fps={60}
					style={{ cursor: "crosshair" }}
					title={t().PAINT}
				/>
				<SketchForm lang={props.lang} onReset={resetSketch} />
			</SketchProvider>
		</ModelProvider>
	);
}
