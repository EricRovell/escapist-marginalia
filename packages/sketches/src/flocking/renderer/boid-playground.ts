import type { ConfigurableSketch, ConfigureAction, RenderArguments, UpdateArguments } from "sketch";

import { BoidSimulation } from "../lib";
import { drawBoid } from "./draw-boid";

import type { BoidSimulationOptions } from "../types";

export interface BoidParams extends BoidSimulationOptions {
	seed: number;
	showPerception: boolean;
	showTree: boolean;
}

interface PlaygroundOptions {
	createRandom: (seed: number) => () => number;
	report: (stats: { neighbors: number; x: number; y: number }) => void;
}

export function createBoidPlayground(model: BoidParams, { createRandom, report }: PlaygroundOptions): ConfigurableSketch<BoidParams> {
	const { count, seed } = model;
	const simulation = new BoidSimulation(model);

	function setup({ height, width }: RenderArguments) {
		simulation.initialize(width, height, createRandom(seed));
	}

	function update({ deltaTime }: UpdateArguments) {
		simulation.step(deltaTime);
	}

	function draw({ context, height, width }: RenderArguments) {
		context.fillStyle = "#0f172a";
		context.fillRect(0, 0, width, height);

		if (model.useQuadtree && model.showTree) {
			context.save();
			context.globalAlpha = 0.4;
			simulation.buildTree().render(context);
			context.restore();
		}

		const [ first ] = simulation.boids;
		const nearby = simulation.neighborsOf(first);

		for (const [ index, boid ] of simulation.boids.entries()) {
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

		simulation.refresh();

		return "repaint";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
