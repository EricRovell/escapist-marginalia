import { randInt } from "utils/random";

import type { ConfigurableSketch, RenderArguments } from "sketch";

import { AttractorField } from "../lib";
import { drawTrails } from "./draw-trails";

import type { Model } from "../types";

export function createTheAttractor(model: Model): ConfigurableSketch<Model> {
	const field = new AttractorField(model);
	const hueShift = randInt(0, 360);

	function setup({ context, height, width }: RenderArguments) {
		context.lineWidth = 1;
		field.initialize(width, height);
	}

	function update() {
		field.step();
	}

	function draw({ context }: RenderArguments) {
		drawTrails(context, field, hueShift);
	}

	return {
		draw,
		setup,
		update
	};
}
