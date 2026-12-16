import { clamp } from "utils/math";

import type { CanvasDrag, CanvasZoom, ConfigurableSketch, ConfigureAction, RenderArguments, UpdateArguments } from "sketch";

import { DEFAULT_VIEW } from "../consts";
import { Projection, Stack } from "../lib";
import { drawStack } from "./draw-stack";

import type { Model, View } from "../types";

export function createParallax(model: Model): ConfigurableSketch<Model> {
	const stack = new Stack(model);
	const view = { ...DEFAULT_VIEW };
	let projection: Projection | undefined;

	function invalidateProjection() {
		projection = undefined;
	}

	function updateView(changes: Partial<View>) {
		Object.assign(view, changes);
		invalidateProjection();
	}

	function setup() {
		invalidateProjection();
	}

	function update({ deltaTime }: UpdateArguments) {
		stack.step(deltaTime);
	}

	function draw(frame: RenderArguments) {
		projection ??= new Projection({
			height: frame.height,
			model,
			view,
			width: frame.width
		});
		drawStack(frame, stack, projection, model);
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		if ("layers" in changes || "dots" in changes) {
			stack.refresh();
		}

		if ("layers" in changes || "size" in changes || "spacing" in changes) {
			invalidateProjection();
		}

		return "repaint";
	}

	function drag({ dx, dy, height, width }: CanvasDrag) {
		const sensitivity = Math.PI / Math.min(width, height);
		updateView({
			pitch: clamp(view.pitch + dy * sensitivity, -Math.PI / 2, Math.PI / 2),
			yaw: view.yaw + dx * sensitivity
		});
	}

	function pan({ dx, dy, height, width }: CanvasDrag) {
		updateView({
			panX: view.panX + dx / width,
			panY: view.panY + dy / height
		});
	}

	function reset() {
		updateView(DEFAULT_VIEW);
	}

	function zoom({ factor }: CanvasZoom) {
		updateView({ zoom: clamp(view.zoom * factor, 0.3, 3) });
	}

	const gestures = {
		drag,
		pan,
		reset,
		zoom
	};

	return {
		configure,
		draw,
		gestures,
		setup,
		update
	};
}
