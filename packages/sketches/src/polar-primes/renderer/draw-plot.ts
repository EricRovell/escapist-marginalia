import type { RenderArguments } from "sketch";

import type { PrimePoint } from "../lib";
import type { Model, View } from "../types";

export function drawPlot({ context, height, width }: RenderArguments, points: PrimePoint[], model: Model, view: View, from: number, to: number) {
	const size = Math.min(width, height);
	const diameter = size * 0.95;
	const side = diameter * model.pointSize / 100;
	const scale = diameter * view.zoom / (2 * points[model.count - 1].prime);
	const centerX = width / 2 + size * view.panX;
	const centerY = height / 2 + size * view.panY;

	if (from === 0) {
		context.fillStyle = model.background;
		context.fillRect(0, 0, width, height);
	}

	context.fillStyle = model.color;

	for (let i = from; i < to; i++) {
		const x = centerX + points[i].x * scale - side / 2;
		const y = centerY - points[i].y * scale - side / 2;

		if (x > -side && x < width && y > -side && y < height) {
			context.fillRect(x, y, side, side);
		}
	}
}
