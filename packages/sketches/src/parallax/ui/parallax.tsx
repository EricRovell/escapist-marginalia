import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, FPS, translations } from "../consts";
import { createParallax } from "../renderer";
import { SketchForm } from "./parallax-form";

import type { ParallaxProps } from "../types";

export function Parallax(props: ParallaxProps) {
	const player = createSketchPlayer({
		create: createParallax,
		defaults: DEFAULT_MODEL
	});
	const t = () => translations[props.lang ?? "en"];

	return (
		<>
			<Sketch
				aria-description={t().ORBIT}
				aria-label={t().TITLE}
				fps={FPS}
				player={player}
				title={t().ORBIT}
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
