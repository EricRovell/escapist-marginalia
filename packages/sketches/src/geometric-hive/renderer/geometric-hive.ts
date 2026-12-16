import type { ConfigurableSketch, ConfigureAction, RenderArguments } from "sketch";

import { createHive } from "../lib";

import type { Model } from "../types";

export function createGeometricHive(model: Model): ConfigurableSketch<Model> {
	let hive: ReturnType<typeof createHive>;

	function setup({ height, width }: RenderArguments) {
		hive = createHive(width, height, model);
	}

	function update() {
		hive.step();
	}

	function draw({ context, height, width }: RenderArguments) {
		context.fillStyle = model.background;
		context.fillRect(0, 0, width, height);

		const size = model.particle_size / model.particle_gap;
		const inset = (model.particle_size - size) / 2;

		for (const { hue, position } of hive.particles) {
			context.fillStyle = `hsl(${hue}, 100%, 50%)`;
			context.fillRect(position.x + inset, position.y + inset, size, size);
		}
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		return Object.keys(changes).every(key => key === "background") ? "live" : "restart";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
