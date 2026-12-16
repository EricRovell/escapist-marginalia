import type { ConfigurableSketch, ConfigureAction, RenderArguments, UpdateArguments } from "sketch";

import { Boid, createBoidTree, queryBoids } from "../lib";
import { drawBoid } from "./draw-boid";

import type { BehaviorCoef } from "../types";

export interface BoidParams extends BehaviorCoef {
	bound: boolean;
	capacity: number;
	count: number;
	forceLimit: number;
	scale: number;
	seed: number;
	showPerception: boolean;
	showTree: boolean;
	speedLimit: number;
	useQuadtree: boolean;
}

interface PlaygroundOptions {
	createRandom: (seed: number) => () => number;
	report: (stats: { neighbors: number; x: number; y: number }) => void;
}

const TICK = 1000 / 60;

export function createBoidPlayground(model: BoidParams, { createRandom, report }: PlaygroundOptions): ConfigurableSketch<BoidParams> {
	const { count, seed } = model;
	const boids: Boid[] = [];
	let accumulator = 0;

	function setup({ height, width }: RenderArguments) {
		const random = createRandom(seed);
		boids.length = 0;
		accumulator = 0;

		for (let index = 0; index < count; index++) {
			const boid = new Boid({
				forceLimit: model.forceLimit,
				scale: model.scale,
				separation: 1500,
				speedLimit: model.speedLimit,
				x: index === 0 ? width / 2 : width * (0.15 + random() * 0.7),
				y: index === 0 ? height / 2 : height * (0.15 + random() * 0.7)
			});
			const heading = index === 0 ? 0 : random() * Math.PI * 2;
			boid.speed.set(Math.cos(heading) * model.speedLimit, Math.sin(heading) * model.speedLimit);
			boids.push(boid);
		}
	}

	function update({ deltaTime, height, width }: UpdateArguments) {
		accumulator += deltaTime;

		while (accumulator + 0.00001 >= TICK) {
			const tree = model.useQuadtree ? createBoidTree(boids, model.capacity, width, height) : undefined;

			for (const boid of boids) {
				const nearby = tree ? queryBoids(tree, boid, model.perception) : boids;
				boid.applyBehaviors(nearby, model);
			}

			for (const boid of boids) {
				boid.move();
				boid.handleBorders(width, height, model.bound);
			}

			accumulator -= TICK;
		}
	}

	function draw({ context, height, width }: RenderArguments) {
		context.fillStyle = "#0f172a";
		context.fillRect(0, 0, width, height);

		if (model.useQuadtree && model.showTree) {
			context.save();
			context.globalAlpha = 0.4;
			createBoidTree(boids, model.capacity, width, height).render(context);
			context.restore();
		}

		const first = boids[0];
		const nearby = boids.filter(boid => boid !== first && first.position.distance(boid.position) < model.perception);

		for (const [ index, boid ] of boids.entries()) {
			drawBoid(context, boid, model.showPerception && index === 0 ? model.perception : 0);
		}

		if (model.showPerception) {
			context.fillStyle = "#5eead4";

			for (const boid of [ first, ...nearby ]) {
				context.beginPath();
				context.arc(boid.position.x, boid.position.y, 2, 0, 2 * Math.PI);
				context.fill();
			}
		}

		report({
			neighbors: nearby.length,
			x: first.position.x,
			y: first.position.y
		});
	}

	function configure(): ConfigureAction {
		if (count !== model.count || seed !== model.seed) {
			return "restart";
		}

		for (const boid of boids) {
			boid.forceLimit = model.forceLimit;
			boid.scale = model.scale;
			boid.speedLimit = model.speedLimit;
		}

		return "repaint";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
