import { randInt } from "utils/random";

import { Boid } from "./boid";
import { createBoidTree, queryBoids } from "./boid-tree";

import type { FlockOptions } from "../types";

export class Flock {
	readonly boids: Boid[] = [];

	get tree() {
		if (this.index?.capacity !== this.model.capacity) {
			this.index = createBoidTree(this.boids, this.model.capacity, this.width, this.height);
		}

		return this.index;
	}

	private height = 0;
	private index: ReturnType<typeof createBoidTree> | undefined;
	private readonly model: FlockOptions;
	private width = 0;

	constructor(model: FlockOptions) {
		this.model = model;
	}

	initialize(width: number, height: number) {
		this.width = width;
		this.height = height;
		this.index = undefined;
		this.boids.length = 0;

		for (let i = 0; i < this.model.boids; i++) {
			this.boids.push(new Boid({
				scale: this.model.scale,
				separation: 1500,
				x: randInt(100, width),
				y: randInt(100, height)
			}));
		}
	}

	step() {
		const tree = this.model.qtree ? this.tree : undefined;

		// Each boid moves immediately, so later boids see its updated position.
		for (const boid of this.boids) {
			const neighbours = tree ? queryBoids(tree, boid, this.model.perception) : this.boids;
			boid.handleBorders(this.width, this.height, this.model.bound);
			boid.applyBehaviors(neighbours, this.model);
			boid.move();
		}

		this.index = undefined;
	}
}
