import { describe, expect, it } from "vitest";

import { DEFAULT_MODEL } from "../consts";
import { BoidSimulation } from "./boid-simulation";
import { Flock } from "./flock";

import type { Boid } from "./boid";

const steering = {
	align: 0,
	bound: true,
	capacity: 4,
	cohesion: 1,
	perception: 20,
	scale: 5,
	separate: 0
};

const playground = {
	...steering,
	count: 2,
	forceLimit: 0.05,
	speedLimit: 1,
	useQuadtree: true
};

function arrangePair([ first, second ]: Boid[]) {
	// In one tick the first boid crosses from the left of the second to its right.
	first.position.set(100, 100);
	first.speed.set(1, 0);
	second.position.set(100.5, 100);
	second.speed.set(0, 0.25);
}

describe("Flocking", () => {
	it.each([ true, false ])("steers toward the updated position of earlier boids with quadtree = %s", qtree => {
		const flock = new Flock({
			...DEFAULT_MODEL,
			...steering,
			boids: 2,
			qtree
		});
		flock.initialize(200, 200);
		arrangePair(flock.boids);
		flock.step();
		expect(flock.boids[0].position.x).toBe(101);
		expect(flock.boids[1].speed.x).toBeGreaterThan(0);
	});

	it("reuses the spatial index until positions, capacity or bounds change", () => {
		const model = {
			...DEFAULT_MODEL,
			boids: 2
		};
		const flock = new Flock(model);
		flock.initialize(200, 200);
		arrangePair(flock.boids);
		const initial = flock.tree;
		expect(flock.tree).toBe(initial);
		flock.step();
		expect(flock.tree).not.toBe(initial);
		model.capacity = 1;
		expect(flock.tree.capacity).toBe(1);
		flock.initialize(300, 240);
		expect(flock.tree.width).toBe(300);
		expect(flock.tree.height).toBe(240);
		expect(flock.boids).toHaveLength(2);
	});
});

describe("Boid playground", () => {
	it.each([ true, false ])("steers all boids before moving any of them with quadtree = %s", useQuadtree => {
		const simulation = new BoidSimulation({
			...playground,
			useQuadtree
		});
		simulation.initialize(200, 200, () => 0.5);
		arrangePair(simulation.boids);
		simulation.step(1000 / 60);
		expect(simulation.boids[0].position.x).toBe(101);
		expect(simulation.boids[1].speed.x).toBeLessThan(0);
	});

	it("accumulates fractional ticks and discards leftover time on reset", () => {
		const simulation = new BoidSimulation({
			...playground,
			count: 1
		});
		simulation.initialize(200, 200, () => 0.5);
		simulation.step(10);
		expect(simulation.boids[0].position.x).toBe(100);
		simulation.step(30);
		expect(simulation.boids[0].position.x).toBe(102);

		simulation.initialize(200, 200, () => 0.5);
		simulation.step(12);
		expect(simulation.boids[0].position.x).toBe(100);
	});

	it("refreshes boid settings and perception without moving the flock", () => {
		const model = { ...playground };
		const simulation = new BoidSimulation(model);
		simulation.initialize(200, 200, () => 0.5);
		const [ first, second ] = simulation.boids;
		second.position.set(130, 100);
		expect(simulation.neighborsOf(first)).toStrictEqual([]);
		model.perception = 40;
		model.scale = 7;
		model.speedLimit = 2;
		simulation.refresh();
		expect(simulation.neighborsOf(first)).toStrictEqual([ second ]);
		expect(first.scale).toBe(7);
		expect(second.speedLimit).toBe(2);
		expect(first.position.x).toBe(100);
	});
});
