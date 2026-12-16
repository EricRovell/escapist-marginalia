import { randColor, randFloat, randInt } from "utils/random";

import { createCharacterPicker } from "./digital-rain-characters";

import type { RainOptions } from "../types";

interface Drop {
	char: string;
	color: string;
	row: number;
}

export class Rain {
	readonly drops: Drop[] = [];
	private height = 0;
	private readonly model: RainOptions;
	private pick: () => string;
	private rows = 0;

	constructor(model: RainOptions) {
		this.model = model;
		this.pick = createCharacterPicker(model.chars);
	}

	initialize(width: number, height: number) {
		const columns = Math.floor(width / this.model.scale) + 1;
		this.height = height;
		this.rows = Math.floor(height / this.model.scale) + 1;
		this.drops.length = 0;

		for (let i = 0; i < columns; i++) {
			this.drops.push({
				char: this.pick(),
				color: this.color(),
				row: randInt(0, this.rows)
			});
		}
	}

	refreshCharacters() {
		this.pick = createCharacterPicker(this.model.chars);
	}

	step() {
		for (const drop of this.drops) {
			const depth = this.height * 2 * randFloat(0, this.model.depth);
			drop.char = this.pick();
			drop.color = this.color();

			if (drop.row >= this.rows || drop.row > depth) {
				drop.row = this.model.distributed ? randInt(0, this.rows) : 0;
			} else {
				drop.row++;
			}
		}
	}

	private color() {
		return this.model.random_colors ? randColor() : this.model.color;
	}
}
