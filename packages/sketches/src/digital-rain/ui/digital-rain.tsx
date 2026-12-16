import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, translations } from "../consts";
import { createDigitalRain } from "../renderer";
import { SketchForm } from "./digital-rain-form";

import type { DigitalRainProps } from "../types";

export function DigitalRain(props: DigitalRainProps) {
	const player = createSketchPlayer({
		create: createDigitalRain,
		defaults: DEFAULT_MODEL
	});

	return (
		<>
			<Sketch
				aria-label={translations[props.lang ?? "en"].TITLE}
				fps={12}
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
