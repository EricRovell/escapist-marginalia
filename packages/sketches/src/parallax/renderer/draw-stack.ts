import type { RenderArguments } from "sketch";

import type { Projection, Stack } from "../lib";
import type { Model } from "../types";

// Project the rim as well as the center so dots foreshorten with their square.
const CIRCLE = Array.from({ length: 48 }, (_, index) => {
	const angle = index * Math.PI * 2 / 48;

	return {
		x: Math.cos(angle),
		y: Math.sin(angle)
	};
});

export function drawStack({ context, height, width }: RenderArguments, stack: Stack, projection: Projection, model: Model) {
	const radius = model.diameter / 2;
	const { limit } = stack;

	context.save();
	context.fillStyle = model.background;
	context.fillRect(0, 0, width, height);
	context.translate(projection.x, projection.y);
	context.scale(projection.scale, projection.scale);

	for (const plane of projection.planes) {
		context.fillStyle = model.color;
		context.beginPath();

		for (const corner of plane.corners) {
			context.lineTo(corner.x, corner.y);
		}

		context.fill();
		context.fillStyle = model.background;
		context.globalAlpha = 200 / 255;

		for (const dot of stack.layers[plane.index]) {
			context.beginPath();

			for (const point of CIRCLE) {
				const rim = projection.project(dot.x * limit + point.x * radius, dot.y * limit + point.y * radius, plane.z + 1);
				context.lineTo(rim.x, rim.y);
			}

			context.fill();
		}

		context.globalAlpha = 1;
	}

	context.restore();
}
