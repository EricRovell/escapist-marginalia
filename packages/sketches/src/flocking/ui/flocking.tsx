import { createSketchPlayer, Sketch } from "sketch";

import { DEFAULT_MODEL } from "../consts";
import { createFlocking } from "../renderer";
import { SketchForm } from "./flocking-form";

import type { FlockingProps } from "../types";

export function Flocking(props: FlockingProps) {
	const player = createSketchPlayer({
		create: createFlocking,
		defaults: DEFAULT_MODEL
	});

	return (
		<>
			<Sketch autoclear player={player} />
			<SketchForm
				lang={props.lang}
				onChange={player.configure}
				onReset={player.restoreDefaults}
				params={player.params}
			/>
		</>
	);
}
