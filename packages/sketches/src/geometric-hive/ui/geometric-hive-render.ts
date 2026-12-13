import type { Renderer, SketchConstructor } from "sketch";

import { createHive, useModel } from "../lib";

export const sketch: SketchConstructor = () => () => {
	const { model } = useModel();
	let hive: ReturnType<typeof createHive>;

	const setup: Renderer = ({ height, width }) => {
		hive = createHive(width, height, model);
	};

	const draw: Renderer = ({ context, height, width }) => {
		context.fillStyle = model.background;
		context.fillRect(0, 0, width, height);

		hive.step();

		const size = model.particle_size / model.particle_gap;
		const inset = (model.particle_size - size) / 2;

		for (const { hue, position } of hive.particles) {
			context.fillStyle = `hsl(${hue}, 100%, 50%)`;
			context.fillRect(position.x + inset, position.y + inset, size, size);
		}
	};

	return {
		draw,
		setup
	};
};
