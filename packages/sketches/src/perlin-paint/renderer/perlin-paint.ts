import type { CanvasDrag, CanvasPosition, ConfigurableSketch, ConfigureAction, RenderArguments, SketchPlayback, UpdateArguments } from "sketch";

import { Painting } from "../lib";
import { drawPainting, getPaper } from "./draw-painting";

import type { Model } from "../types";

export function createPerlinPaint(model: Model, { isPaused }: Pick<SketchPlayback, "isPaused">): ConfigurableSketch<Model> {
	const painting = new Painting(model);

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

	function update({ deltaTime }: UpdateArguments) {
		painting.step(deltaTime);
	}

	function draw(frame: RenderArguments) {
		drawPainting(frame, painting, model);
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		if ("limit" in changes || "lightness" in changes || "scale" in changes || "saturation" in changes) {
			painting.refresh();
		}

		return "repaint";
	}

	function drag(movement: CanvasDrag) {
		stroke(movement, movement.dx, movement.dy);
	}

	function press(position: CanvasPosition) {
		stroke(position);
	}

	const gestures = {
		drag,
		press
	};

	return {
		configure,
		draw,
		gestures,
		update
	};
}
