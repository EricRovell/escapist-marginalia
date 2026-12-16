import { randInt } from "utils/random";

import { advanceParticle, makeAttractor, makeParticle } from "./attractor";

import type { Attractor, Model, Particle } from "../types";

interface Trail {
	particle: Particle;
	x: number;
	y: number;
}

export class AttractorField {
	readonly trails: Trail[] = [];
	private attractors: Attractor[] = [];
	private height = 0;
	private readonly model: Model;
	private width = 0;

	constructor(model: Model) {
		this.model = model;
	}

	initialize(width: number, height: number) {
		this.width = width;
		this.height = height;
		this.attractors = Array.from({ length: this.model.attractors }, () => makeAttractor(width, height));
		this.trails.length = 0;

		for (let i = 0; i < this.model.particles; i++) {
			const particle = makeParticle(width, height, this.model.lifetime);
			// Stagger the initial particles so they don't all expire together.
			particle.lifetime = randInt(0, this.model.lifetime);
			this.trails.push({
				particle,
				x: particle.x,
				y: particle.y
			});
		}
	}

	step() {
		for (const trail of this.trails) {
			if (trail.particle.lifetime <= 0) {
				trail.particle = makeParticle(this.width, this.height, this.model.lifetime);
			}

			// Start at the new position on respawn so the trail never jumps across the field.
			trail.x = trail.particle.x;
			trail.y = trail.particle.y;
			advanceParticle(trail.particle, this.attractors);
		}
	}
}
