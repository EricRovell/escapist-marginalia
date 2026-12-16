import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, translations } from "../consts";
import { createChaosGame } from "../renderer";
import { SketchForm } from "./chaos-game-form";

import type { ChaosGameProps } from "../types";

export function ChaosGame(props: ChaosGameProps) {
	const player = createSketchPlayer({
		create: createChaosGame,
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
