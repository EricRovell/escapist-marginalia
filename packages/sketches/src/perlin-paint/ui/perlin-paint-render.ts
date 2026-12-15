import { useSketch } from "sketch";
import { createEffect, untrack } from "solid-js";

import type { CanvasPosition, RenderArguments, SketchConstructor } from "sketch";

import { growth, Painting, useModel } from "../lib";

function getPaper({ height, width }: Pick<CanvasPosition, "height" | "width">) {
	const size = Math.min(height, width) * 0.75;

	return {
		left: (width - size) / 2,
		size,
		top: (height - size) / 2
	};
}

export const sketch: SketchConstructor = () => () => {
	const { model } = useModel();
	const { isPaused } = useSketch();
	const painting = new Painting(model);
	let frame: RenderArguments | undefined;

	function paint() {
		if (!frame) {
			return;
		}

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

	function stroke(position: CanvasPosition, dx = 0, dy = 0) {
		const { left, size, top } = getPaper(position);
		const paused = isPaused();
		// Fill the gaps between pointer events on quick swipes.
		const spacing = size * model.minDiameter / 200;
		const steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / spacing));

		for (let i = steps - 1; i >= 0; i--) {
			const x = (position.x - left - dx * i / steps) / size;
			const y = (position.y - top - dy * i / steps) / size;
			painting.stamp(x, y, paused);
		}
	}

	createEffect(() => ({ ...model }), () => {
		painting.refresh();
		untrack(paint);
	});

	return {
		draw: args => {
			frame = args;
			painting.step(args.deltaTime);
			paint();
		},
		gestures: {
			drag: movement => stroke(movement, movement.dx, movement.dy),
			press: stroke
		}
	};
};
