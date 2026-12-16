import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, translations } from "../consts";
import { createTheAttractor } from "../renderer";
import { SketchForm } from "./the-attractor-form";

import type { TheAttractorProps } from "../types";

export function TheAttractor(props: TheAttractorProps) {
	const player = createSketchPlayer({
		create: createTheAttractor,
		defaults: DEFAULT_MODEL
	});

	return (
		<>
			<Sketch
				aria-label={translations[props.lang ?? "en"].TITLE}
				player={player}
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
