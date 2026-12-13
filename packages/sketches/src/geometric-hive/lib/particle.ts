import { randFloat, randInt } from "utils/random";

import type { ParticleOptions, Position } from "../types";

export class Particle {
	readonly hue = randInt(0, 360);
	readonly position: Position;
	private previous?: Position;
	private readonly speed: number;
	private target?: Position;

	constructor({ position, speedBase }: ParticleOptions) {
		this.position = position;
		this.speed = speedBase + randFloat(0, 0.01);
	}

	canMoveTo(hole: Position) {
		return !this.target && (this.previous?.x !== hole.x || this.previous.y !== hole.y);
	}

	moveTo(hole: Position) {
		this.previous = { ...this.position };
		this.target = hole;
	}

	step() {
		if (!this.target) {
			return;
		}

		const { x, y } = this.target;
		this.position.x += (x - this.position.x) * this.speed;
		this.position.y += (y - this.position.y) * this.speed;

		if (Math.abs(this.position.x - x) < 1 && Math.abs(this.position.y - y) < 1) {
			this.position.x = x;
			this.position.y = y;
			this.target = undefined;

			return this.previous;
		}

		return undefined;
	}
}
