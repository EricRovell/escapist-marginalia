import { randInt } from "utils/random";

import type { Renderer, SketchConstructor } from "sketch";

import { advanceParticle, makeAttractor, makeParticle, useModel } from "../lib";

import type { Attractor, Particle } from "../types";

export const sketch: SketchConstructor = () => () => {
	const { model } = useModel();
	const hueShift = randInt(0, 360);
	let attractors: Attractor[];
	let particles: Particle[];

	const setup: Renderer = ({ context, height, width }) => {
		context.lineWidth = 1;
		attractors = Array.from({ length: model.attractors }, () => makeAttractor(width, height));
		particles = Array.from({ length: model.particles }, () => {
			const particle = makeParticle(width, height, model.lifetime);
			// Stagger the initial particles so they don't all expire together.
			particle.lifetime = randInt(0, model.lifetime);

			return particle;
		});
	};

	const draw: Renderer = ({ context, height, width }) => {
		for (let i = 0; i < particles.length; i++) {
			if (particles[i].lifetime <= 0) {
				particles[i] = makeParticle(width, height, model.lifetime);
			}

			const particle = particles[i];
			const { x, y } = particle;
			advanceParticle(particle, attractors);

			const speed = Math.hypot(x - particle.x, y - particle.y);
			const hue = (Math.min(speed * 100, 300) + hueShift) % 360;

			context.beginPath();
			context.moveTo(x, y);
			context.lineTo(particle.x, particle.y);
			context.strokeStyle = `hsl(${hue}, ${particle.saturation}%, ${particle.lightness}%)`;
			context.stroke();
		}
	};

	return {
		draw,
		setup
	};
};
