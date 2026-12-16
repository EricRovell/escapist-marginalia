import { randColor, randFloat, randInt } from "utils/random";

import type { ConfigurableSketch, ConfigureAction, RenderArguments, UpdateArguments } from "sketch";

import { createCharacterPicker } from "../lib";

import type { Model } from "../types";

interface Drop {
	char: string;
	color: string;
	row: number;
}

export function createDigitalRain(model: Model): ConfigurableSketch<Model> {
	let pick = createCharacterPicker(model.chars);
	let drops: Drop[];
	let rows: number;

	function color() {
		return model.random_colors ? randColor() : model.color;
	}

	function setup({ height, width }: RenderArguments) {
		const columns = Math.floor(width / model.scale) + 1;
		rows = Math.floor(height / model.scale) + 1;
		drops = Array.from({ length: columns }, () => ({
			char: pick(),
			color: color(),
			row: randInt(0, rows)
		}));
	}

	function update({ height }: UpdateArguments) {
		for (const drop of drops) {
			const depth = height * 2 * randFloat(0, model.depth);
			drop.char = pick();
			drop.color = color();

			if (drop.row >= rows || drop.row > depth) {
				drop.row = model.distributed ? randInt(0, rows) : 0;
			} else {
				drop.row++;
			}
		}
	}

	function draw({ context, height, width }: RenderArguments) {
		context.fillStyle = model.background;
		context.fillRect(0, 0, width, height);

		for (const [ index, drop ] of drops.entries()) {
			context.fillStyle = drop.color;
			context.fillText(drop.char, index * model.scale, drop.row * model.scale);
		}
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		if ("scale" in changes || "depth" in changes || "background" in changes) {
			return "restart";
		}

		if ("chars" in changes) {
			pick = createCharacterPicker(model.chars);
		}

		return "live";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
