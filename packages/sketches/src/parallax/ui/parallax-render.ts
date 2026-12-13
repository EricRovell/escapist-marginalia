import { createEffect, untrack } from "solid-js";
import { clamp } from "utils/math";

import type { RenderArguments, SketchConstructor } from "sketch";

import { DEFAULT_VIEW } from "../consts";
import { Projection, Stack, useModel } from "../lib";

import type { View } from "../types";

// Project the rim as well as the center so dots foreshorten with their square.
const CIRCLE = Array.from({ length: 48 }, (_, index) => {
	const angle = index * Math.PI * 2 / 48;

	return {
		x: Math.cos(angle),
		y: Math.sin(angle)
	};
});

export const sketch: SketchConstructor = () => () => {
	const { model } = useModel();
	const stack = new Stack(model);
	const view = { ...DEFAULT_VIEW };
	let frame: RenderArguments | undefined;
	let projection: Projection | undefined;

	function invalidateProjection() {
		projection = undefined;
	}

	function updateView(changes: Partial<View>) {
		Object.assign(view, changes);
		invalidateProjection();
	}

	function paint(deltaTime = 0) {
		if (!frame) {
			return;
		}

		const { context, height, width } = frame;
		projection ??= new Projection({
			height,
			model,
			view,
			width
		});
		const radius = model.diameter / 2;
		const { limit } = stack;
		stack.step(deltaTime);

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

	// Form edits can arrive even while playback is paused.
	createEffect(() => ({ ...model }), () => {
		invalidateProjection();
		untrack(paint);
	});

	return {
		draw: args => {
			frame = args;
			paint(args.deltaTime);
		},
		gestures: {
			drag: ({ dx, dy, height, width }) => {
				const sensitivity = Math.PI / Math.min(width, height);
				updateView({
					pitch: clamp(view.pitch + dy * sensitivity, -Math.PI / 2, Math.PI / 2),
					yaw: view.yaw + dx * sensitivity
				});
			},
			pan: ({ dx, dy, height, width }) => updateView({
				panX: view.panX + dx / width,
				panY: view.panY + dy / height
			}),
			reset: () => updateView(DEFAULT_VIEW),
			zoom: ({ factor }) => updateView({ zoom: clamp(view.zoom * factor, 0.3, 3) })
		},
		setup: invalidateProjection
	};
};
