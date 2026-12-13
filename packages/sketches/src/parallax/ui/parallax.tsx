import { createRenderSignal, Sketch, SketchProvider } from "sketch";

import { FPS, translations } from "../consts";
import { ModelProvider } from "../lib";
import { SketchForm } from "./parallax-form";
import { sketch } from "./parallax-render";

import type { ParallaxProps } from "../types";

export function Parallax(props: ParallaxProps) {
	const { getSketch, resetSketch } = createRenderSignal(sketch);
	const t = () => translations[props.lang ?? "en"];

	return (
		<ModelProvider>
			<SketchProvider>
				<Sketch
					aria-description={t().ORBIT}
					aria-label={t().TITLE}
					createSketch={getSketch()}
					fps={FPS}
					title={t().ORBIT}
				/>
				<SketchForm lang={props.lang} onReset={resetSketch} />
			</SketchProvider>
		</ModelProvider>
	);
}
