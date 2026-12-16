import type { CanvasPosition, RenderArguments } from "sketch";

import { growth, type Painting } from "../lib";

import type { Model } from "../types";

export function getPaper({ height, width }: Pick<CanvasPosition, "height" | "width">) {
	const size = Math.min(height, width) * 0.75;

	return {
		left: (width - size) / 2,
		size,
		top: (height - size) / 2
	};
}

export function drawPainting(frame: RenderArguments, painting: Painting, model: Model) {
	const { context, height, width } = frame;
	const { left, size, top } = getPaper(frame);
	const { growth: duration, maxDiameter, minDiameter, opacity } = model;
	const border = Math.min(8, size / 60);

	context.save();
	context.fillStyle = "#f5f7fa";
	context.fillRect(0, 0, width, height);
	context.fillStyle = "#323133";
	context.fillRect(left - border, top - border, size + 2 * border, size + 2 * border);
	context.translate(left, top);
	context.scale(size, size);
	context.fillStyle = "white";
	context.fillRect(0, 0, 1, 1);
	context.beginPath();
	context.rect(0, 0, 1, 1);
	context.clip();

	for (const circle of painting.circles) {
		const progress = growth(painting.time - circle.born, duration);
		const diameter = minDiameter + (maxDiameter - minDiameter) * circle.size;
		context.globalAlpha = 1 - progress * (1 - opacity / 100);
		context.fillStyle = circle.color;
		context.beginPath();
		context.arc(circle.x, circle.y, diameter * progress / 200, 0, Math.PI * 2);
		context.fill();
	}

	context.restore();
}
