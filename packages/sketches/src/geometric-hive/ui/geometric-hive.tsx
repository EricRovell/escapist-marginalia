import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL, translations } from "../consts";
import { createGeometricHive } from "../renderer";
import { SketchForm } from "./geometric-hive-form";

import type { GeometricHiveProps } from "../types";

export function GeometricHive(props: GeometricHiveProps) {
	const player = createSketchPlayer({
		create: createGeometricHive,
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
