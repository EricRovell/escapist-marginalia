import { randBool, randItem } from "utils/random";

import { Particle } from "./particle";

import type { Model, Position } from "../types";

export function createHive(width: number, height: number, model: Model) {
	const { gap_frequency: density, particle_size: size, particle_speed_base: speedBase } = model;
	const columns = Math.floor(width / size);
	const rows = Math.floor(height / size);
	const grid = Array.from({ length: columns }, () => new Array<Particle | undefined>(rows));
	const particles: Particle[] = [];
	const holes = new Set<Position>();

	for (let x = 0; x < columns; x++) {
		for (let y = 0; y < rows; y++) {
			const position = {
				x: x * size,
				y: y * size
			};

			if (randBool(density)) {
				const particle = new Particle({
					position,
					speedBase
				});
				particles.push(particle);
				grid[x][y] = particle;
			} else {
				holes.add(position);
			}
		}
	}

	const neighbors: Particle[] = [];

	function step() {
		for (const hole of holes) {
			const column = hole.x / size;
			const row = hole.y / size;
			neighbors.length = 0;

			for (let x = column - 1; x <= column + 1; x++) {
				for (let y = row - 1; y <= row + 1; y++) {
					const particle = grid[x]?.[y];

					if (particle?.canMoveTo(hole)) {
						neighbors.push(particle);
					}
				}
			}

			if (!neighbors.length) {
				continue;
			}

			// Reserve the destination now. The origin opens only after the particle arrives.
			const [ particle ] = randItem(neighbors);
			grid[particle.position.x / size][particle.position.y / size] = undefined;
			grid[column][row] = particle;
			particle.moveTo(hole);
			holes.delete(hole);
		}

		for (const particle of particles) {
			const origin = particle.step();

			if (origin) {
				holes.add(origin);
			}
		}
	}

	return {
		particles,
		step
	};
}
