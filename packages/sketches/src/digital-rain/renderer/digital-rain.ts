import type { ConfigurableSketch, ConfigureAction, RenderArguments } from "sketch";

import { Rain } from "../lib";
import { drawRain } from "./draw-rain";

import type { Model } from "../types";

export function createDigitalRain(model: Model): ConfigurableSketch<Model> {
	const rain = new Rain(model);

	function setup({ height, width }: RenderArguments) {
		rain.initialize(width, height);
	}

	function update() {
		rain.step();
	}

	function draw(frame: RenderArguments) {
		drawRain(frame, rain, model);
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		if ("scale" in changes || "depth" in changes || "background" in changes) {
			return "restart";
		}

		if ("chars" in changes) {
			rain.refreshCharacters();
		}

		return "live";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
