import { createNoise3D, type NoiseFunction3D } from "simplex-noise";

import type { Model } from "../types";

interface Circle {
	born: number;
	color: string;
	phase: number;
	size: number;
	x: number;
	y: number;
}

// Match the Pen's cubic-bezier(.07, .01, 0, 1). Solve x(t) for time, then read y(t).
export function growth(age: number, duration: number) {
	if (age >= duration) {
		return 1;
	}

	const progress = age / duration;
	let low = 0;
	let high = 1;

	for (let i = 0; i < 12; i++) {
		const t = (low + high) / 2;
		const x = 3 * (1 - t) ** 2 * t * 0.07 + t ** 3;

		if (x < progress) {
			low = t;
		} else {
			high = t;
		}
	}

	return 3 * (1 - low) ** 2 * low * 0.01 + 3 * (1 - low) * low ** 2 + low ** 3;
}

export class Painting {
	readonly circles: Circle[] = [];
	time = 0;
	private fraction = 0;
	private readonly model: Model;
	private readonly noise: NoiseFunction3D;
	private phase = 0;

	constructor(model: Model, noise = createNoise3D()) {
		this.model = model;
		this.noise = noise;
	}

	refresh() {
		this.circles.splice(0, Math.max(0, this.circles.length - this.model.limit));

		for (const circle of this.circles) {
			circle.color = this.colorAt(circle.x, circle.y, circle.phase);
		}
	}

	stamp(x: number, y: number, paused: boolean) {
		if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
			// A paused frame has no time to grow a new mark.
			this.add(x, y, paused ? this.time - this.model.growth : this.time, this.phase);
		}
	}

	step(deltaTime: number) {
		const { rate, speed } = this.model;
		this.time += deltaTime;
		this.phase += deltaTime * speed / 1000;

		// Distribute births across the frame so a slower display gets the same painting.
		const count = this.fraction + deltaTime * rate / 1000;
		this.fraction = count % 1;

		for (let i = 1; i <= count; i++) {
			const age = (count - i) * 1000 / rate;
			this.add(Math.random(), Math.random(), this.time - age, this.phase - age * speed / 1000);
		}
	}

	private add(x: number, y: number, born: number, phase: number) {
		if (this.circles.length >= this.model.limit) {
			this.circles.shift();
		}

		this.circles.push({
			born,
			color: this.colorAt(x, y, phase),
			phase,
			size: Math.random(),
			x,
			y
		});
	}

	private colorAt(x: number, y: number, phase: number) {
		const { lightness, saturation, scale } = this.model;
		const hue = (this.noise(x * scale, y * scale, phase) + 1) * 180;

		return `hsl(${hue} ${saturation}% ${lightness}%)`;
	}
}
