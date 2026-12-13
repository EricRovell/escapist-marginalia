import { describe, expect, it } from "vitest";

import { advanceParticle } from "./attractor";

import type { Attractor, Particle } from "../types";

const attractor: Attractor = {
	direction: 1,
	expAngularVelocityCoef: 10000,
	expAngularVelocityMultCoef: 0.1,
	radialVelocityCoef: 0.1,
	radius: 10,
	x: 0,
	y: 0
};

function particleAt(x: number): Particle {
	return {
		lifetime: 10,
		lightness: 50,
		saturation: 80,
		x,
		y: 0
	};
}

describe("The Attractor", () => {
	it("moves tangentially at the target radius", () => {
		const particle = particleAt(10);
		advanceParticle(particle, [ attractor ]);
		expect(particle).toMatchObject({
			x: 10,
			y: 1
		});
	});

	it("combines forces from the same starting position and ages once per frame", () => {
		const particle = particleAt(20);
		advanceParticle(particle, [ attractor, {
			...attractor,
			direction: -1
		} ]);
		expect(particle).toMatchObject({
			lifetime: 9,
			x: 18,
			y: 0
		});
	});

	it("keeps coordinates finite at the center of an attractor", () => {
		const particle = particleAt(0);
		advanceParticle(particle, [ attractor ]);
		expect(particle).toMatchObject({
			x: 0,
			y: 0
		});
	});
});
