import { clamp } from "utils/math";

import type { CanvasDrag, CanvasZoom, ConfigurableSketch, ConfigureAction, RenderArguments, SketchPlayback, UpdateArguments } from "sketch";

import { DEFAULT_VIEW, MODEL_RESTRICTIONS } from "../consts";
import { createPrimePoints } from "../lib";
import { drawPlot } from "./draw-plot";

import type { Model, View } from "../types";

const DURATION = 6000;

export function createPolarPrimes(model: Model, { pause }: Pick<SketchPlayback, "pause">): ConfigurableSketch<Model> {
	const points = createPrimePoints(MODEL_RESTRICTIONS.count.max);
	let view = DEFAULT_VIEW;
	// Show the full plot until the viewer starts a replay.
	let elapsed = DURATION;
	let painted = 0;

	function setup() {
		painted = 0;
	}

	function configure(): ConfigureAction {
		painted = 0;

		return "repaint";
	}

	function update({ deltaTime }: UpdateArguments) {
		if (elapsed === DURATION) {
			elapsed = 0;
			painted = 0;
		}

		elapsed = Math.min(DURATION, elapsed + deltaTime);

		if (elapsed === DURATION) {
			pause();
		}
	}

	function draw(frame: RenderArguments) {
		const end = Math.floor(model.count * elapsed / DURATION);
		drawPlot(frame, points, model, view, painted, end);
		painted = end;
	}

	function setView(next: View) {
		view = next;
		painted = 0;
	}

	function pan({ dx, dy, height, width }: CanvasDrag) {
		const size = Math.min(width, height);
		setView({
			...view,
			panX: view.panX + dx / size,
			panY: view.panY + dy / size
		});
	}

	function zoom({ factor, height, width, x, y }: CanvasZoom) {
		const size = Math.min(width, height);
		const next = clamp(view.zoom * factor, 0.25, 256);
		// Scale the distance to the pointer so the point under it stays put.
		const offset = 1 - next / view.zoom;
		setView({
			panX: view.panX + ((x - width / 2) / size - view.panX) * offset,
			panY: view.panY + ((y - height / 2) / size - view.panY) * offset,
			zoom: next
		});
	}

	function reset() {
		setView(DEFAULT_VIEW);
	}

	const gestures = {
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
