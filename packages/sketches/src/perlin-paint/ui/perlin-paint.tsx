import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, translations } from "../consts";
import { createPerlinPaint } from "../renderer";
import { SketchForm } from "./perlin-paint-form";

import type { PerlinPaintProps } from "../types";

export function PerlinPaint(props: PerlinPaintProps) {
	const player = createSketchPlayer({
		create: createPerlinPaint,
		defaults: DEFAULT_MODEL
	});
	const t = () => translations[props.lang ?? "en"];

	return (
		<>
			<Sketch
				aria-description={t().PAINT}
				aria-label={t().TITLE}
				fps={60}
				player={player}
				style={{ cursor: "crosshair" }}
				title={t().PAINT}
			/>
			<SketchForm
				lang={props.lang}
				onChange={player.configure}
				onReset={player.restoreDefaults}
				params={player.params}
			/>
		</>
	);
}
