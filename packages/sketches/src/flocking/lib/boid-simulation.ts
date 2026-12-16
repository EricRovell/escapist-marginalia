import { Boid } from "./boid";
import { createBoidTree, queryBoids } from "./boid-tree";

import type { BoidSimulationOptions } from "../types";

const TICK = 1000 / 60;

export class BoidSimulation {
	readonly boids: Boid[] = [];
	private accumulator = 0;
	private height = 0;
	private readonly model: BoidSimulationOptions;
	private width = 0;

	constructor(model: BoidSimulationOptions) {
		this.model = model;
	}

	buildTree() {
		return createBoidTree(this.boids, this.model.capacity, this.width, this.height);
	}

	initialize(width: number, height: number, random: () => number) {
		const { count, forceLimit, scale, speedLimit } = this.model;
		this.width = width;
		this.height = height;
		this.boids.length = 0;
		this.accumulator = 0;

		for (let index = 0; index < count; index++) {
			const boid = new Boid({
				forceLimit,
				scale,
				separation: 1500,
				speedLimit,
				x: index === 0 ? width / 2 : width * (0.15 + random() * 0.7),
				y: index === 0 ? height / 2 : height * (0.15 + random() * 0.7)
			});
			const heading = index === 0 ? 0 : random() * Math.PI * 2;
			boid.speed.set(Math.cos(heading) * speedLimit, Math.sin(heading) * speedLimit);
			this.boids.push(boid);
		}
	}

	neighborsOf(target: Boid) {
		return this.boids.filter(boid => boid !== target && target.position.distance(boid.position) < this.model.perception);
	}

	refresh() {
		for (const boid of this.boids) {
			boid.forceLimit = this.model.forceLimit;
			boid.scale = this.model.scale;
			boid.speedLimit = this.model.speedLimit;
		}
	}

	step(deltaTime: number) {
		this.accumulator += deltaTime;

		while (this.accumulator + 0.00001 >= TICK) {
			const tree = this.model.useQuadtree ? this.buildTree() : undefined;

			// Compute every steering force from the same positions before moving the flock.
			for (const boid of this.boids) {
				const nearby = tree ? queryBoids(tree, boid, this.model.perception) : this.boids;
				boid.applyBehaviors(nearby, this.model);
			}

			for (const boid of this.boids) {
				boid.move();
				boid.handleBorders(this.width, this.height, this.model.bound);
			}

			this.accumulator -= TICK;
		}
	}
}
