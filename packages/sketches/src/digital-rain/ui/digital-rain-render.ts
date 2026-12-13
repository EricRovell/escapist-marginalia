import { createMemo } from "solid-js";
import { randColor, randFloat, randInt } from "utils/random";

import type { Renderer, SketchConstructor } from "sketch";

import { createCharacterPicker, useModel } from "../lib";

export const sketch: SketchConstructor = () => () => {
	const { model } = useModel();
	const picker = createMemo(() => createCharacterPicker(model.chars));

	let drops: number[];
	let rows: number;

	const setup: Renderer = ({ height, width }) => {
		const columns = Math.floor(width / model.scale) + 1;
		rows = Math.floor(height / model.scale) + 1;
		drops = Array.from({ length: columns }, () => randInt(0, rows));
	};

	const draw: Renderer = ({ context, height, width }) => {
		context.fillStyle = model.background;
		context.fillRect(0, 0, width, height);
		context.fillStyle = model.color;

		const pick = picker();

		for (let i = 0; i < drops.length; i++) {
			if (model.random_colors) {
				context.fillStyle = randColor();
			}

			const row = drops[i];
			const char = pick();
			const depth = height * 2 * randFloat(0, model.depth);

			context.fillText(char, i * model.scale, row * model.scale);

			if (row >= rows || row > depth) {
				drops[i] = model.distributed ? randInt(0, rows) : 0;
			} else {
				drops[i] = row + 1;
			}
		}
	};

	return {
		draw,
		setup
	};
};
