import { randFloat } from "utils/random";

import { FPS } from "../consts";

import type { Model } from "../types";

class Dot {
	x = 0;
	y = 0;
	private vx = randFloat(-1, 1);
	private vy = randFloat(-1, 1);

	step(distance: number) {
		this.x += this.vx * distance;
		this.y += this.vy * distance;

		if (Math.abs(this.x) > 1) {
			this.x = 2 * Math.sign(this.x) - this.x;
			this.vx *= -1;
		}

		if (Math.abs(this.y) > 1) {
			this.y = 2 * Math.sign(this.y) - this.y;
			this.vy *= -1;
		}
	}
}

export class Stack {
	readonly layers: Dot[][] = [];

	// Positions stay in [-1, 1] so resizing a square or a dot keeps it inside the walls.
	get limit() {
		return (this.model.size - this.model.diameter) / 2;
	}

	private readonly model: Model;

	constructor(model: Model) {
		this.model = model;
		this.refresh();
	}

	refresh() {
		const { dots, layers } = this.model;
		this.layers.length = layers;

		for (let i = 0; i < layers; i++) {
			const layer = this.layers[i] ??= [];
			layer.length = dots;

			for (let j = 0; j < dots; j++) {
				layer[j] ??= new Dot();
			}
		}
	}

	step(deltaTime: number) {
		const distance = this.model.speed * FPS * deltaTime / 1000 / this.limit;

		for (const layer of this.layers) {
			for (const dot of layer) {
				dot.step(distance);
			}
		}
	}
}
