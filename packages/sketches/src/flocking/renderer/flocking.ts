import { randInt } from "utils/random";

import type { ConfigurableSketch, ConfigureAction, RenderArguments, UpdateArguments } from "sketch";

import { Boid, createBoidTree, queryBoids } from "../lib";
import { drawBoid } from "./draw-boid";

import type { Model } from "../types";

export function createFlocking(model: Model): ConfigurableSketch<Model> {
	const boids: Boid[] = [];
	let tree: ReturnType<typeof createBoidTree> | undefined;

	function getTree(width: number, height: number) {
		tree ??= createBoidTree(boids, model.capacity, width, height);

		return tree;
	}

	function setup({ height, width }: RenderArguments) {
		tree = undefined;
		boids.length = 0;

		for (let i = 0; i < model.boids; i++) {
			boids.push(new Boid({
				scale: model.scale,
				separation: 1500,
				x: randInt(100, width),
				y: randInt(100, height)
			}));
		}
	}

	function update({ height, width }: UpdateArguments) {
		const index = model.qtree ? getTree(width, height) : undefined;

		for (const boid of boids) {
			const neighbours = index ? queryBoids(index, boid, model.perception) : boids;
			boid.handleBorders(width, height, model.bound);
			boid.applyBehaviors(neighbours, model);
			boid.move();
		}

		tree = undefined;
	}

	function draw(frame: RenderArguments) {
		if (model.qtree && model.show_qtree) {
			getTree(frame.width, frame.height).render(frame.context);
		}

		for (const boid of boids) {
			drawBoid(frame.context, boid, model.qtree && model.show_perception ? model.perception : 0);
		}
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		if ("boids" in changes || "scale" in changes) {
			return "restart";
		}

		if ("capacity" in changes) {
			tree = undefined;

			return "repaint";
		}

		return "qtree" in changes || "show_qtree" in changes || "show_perception" in changes || "perception" in changes
			? "repaint"
			: "live";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
