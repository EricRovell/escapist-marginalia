import { randInt } from "utils/random";

import type { ConfigurableSketch, RenderArguments, UpdateArguments } from "sketch";

import { advanceParticle, makeAttractor, makeParticle } from "../lib";

import type { Attractor, Model, Particle } from "../types";

interface Trail {
	particle: Particle;
	x: number;
	y: number;
}

export function createTheAttractor(model: Model): ConfigurableSketch<Model> {
	const hueShift = randInt(0, 360);
	let attractors: Attractor[];
	let trails: Trail[];

	function setup({ context, height, width }: RenderArguments) {
		context.lineWidth = 1;
		attractors = Array.from({ length: model.attractors }, () => makeAttractor(width, height));
		trails = Array.from({ length: model.particles }, () => {
			const particle = makeParticle(width, height, model.lifetime);
			// Stagger the initial particles so they don't all expire together.
			particle.lifetime = randInt(0, model.lifetime);

			return {
				particle,
				x: particle.x,
				y: particle.y
			};
		});
	}

	function update({ height, width }: UpdateArguments) {
		for (const trail of trails) {
			if (trail.particle.lifetime <= 0) {
				trail.particle = makeParticle(width, height, model.lifetime);
			}

			trail.x = trail.particle.x;
			trail.y = trail.particle.y;
			advanceParticle(trail.particle, attractors);
		}
	}

	function draw({ context }: RenderArguments) {
		for (const { particle, x, y } of trails) {
			const speed = Math.hypot(x - particle.x, y - particle.y);
			const hue = (Math.min(speed * 100, 300) + hueShift) % 360;
			const color = `hsl(${hue}, ${particle.saturation}%, ${particle.lightness}%)`;

			// Show the initial particle positions even when starting paused.
			if (speed === 0) {
				context.fillStyle = color;
				context.fillRect(x, y, 1, 1);
				continue;
			}

			context.beginPath();
			context.moveTo(x, y);
			context.lineTo(particle.x, particle.y);
			context.strokeStyle = color;
			context.stroke();
		}
	}

	return {
		draw,
		setup,
		update
	};
}
