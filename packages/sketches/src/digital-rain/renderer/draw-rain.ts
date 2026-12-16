import type { RenderArguments } from "sketch";

import type { Rain } from "../lib";
import type { Model } from "../types";

export function drawRain({ context, height, width }: RenderArguments, rain: Rain, model: Model) {
	context.fillStyle = model.background;
	context.fillRect(0, 0, width, height);

	for (const [ index, drop ] of rain.drops.entries()) {
		context.fillStyle = drop.color;
		context.fillText(drop.char, index * model.scale, drop.row * model.scale);
	}
}
