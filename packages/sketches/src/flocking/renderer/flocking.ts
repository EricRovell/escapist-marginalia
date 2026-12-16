import type { ConfigurableSketch, ConfigureAction, RenderArguments } from "sketch";

import { Flock } from "../lib";
import { drawBoid } from "./draw-boid";

import type { Model } from "../types";

export function createFlocking(model: Model): ConfigurableSketch<Model> {
	const flock = new Flock(model);

	function setup({ height, width }: RenderArguments) {
		flock.initialize(width, height);
	}

	function update() {
		flock.step();
	}

	function draw({ context }: RenderArguments) {
		if (model.qtree && model.show_qtree) {
			flock.tree.render(context);
		}

		for (const boid of flock.boids) {
			drawBoid(context, boid, model.qtree && model.show_perception ? model.perception : 0);
		}
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		if ("boids" in changes || "scale" in changes) {
			return "restart";
		}

		return "capacity" in changes || "qtree" in changes || "show_qtree" in changes || "show_perception" in changes || "perception" in changes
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
