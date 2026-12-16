import { Chaos, createPolygon, type Move } from "chaos-game";

import type { ConfigurableSketch, ConfigureAction, RenderArguments, SketchPlayback } from "sketch";

import { getRestrictions } from "../lib";

import type { Model } from "../types";

interface RendererOptions extends Pick<SketchPlayback, "pause"> {
	centerPolygon?: boolean;
}

export function createChaosGame(model: Model, { centerPolygon, pause }: RendererOptions): ConfigurableSketch<Model> {
	const distances = getRestrictions(model.restrictions, model.polygon_sides);
	let chaos: Chaos;
	let points: Move[] = [];
	let colorWheel: string[];

	function setup({ context, height, width }: RenderArguments) {
		points = [];
		context.translate(width / 2, height / 2);

		const polygon = createPolygon(
			model.polygon_sides,
			model.polygon_scale * Math.min(height, width),
			{ angle: model.polygon_origin_theta / 180 * Math.PI }
		);

		// Odd-sided polygons need an offset to center their bounds on the canvas.
		if (centerPolygon) {
			const xs = polygon.vertices.map(vertex => vertex.x);
			const ys = polygon.vertices.map(vertex => vertex.y);
			context.translate(-(Math.min(...xs) + Math.max(...xs)) / 2, -(Math.min(...ys) + Math.max(...ys)) / 2);
		}

		chaos = new Chaos(polygon, {
			distances,
			step: {
				factor: model.step_factor,
				value: model.step_factor ? model.step_coef : model.step_distance
			}
		});

		colorWheel = polygon.verticesPolar.map(({ phi }) => `hsl(${Math.round(phi * 180 / Math.PI)} 75% 50%)`);

		if (model.polygon_visible) {
			context.strokeStyle = model.polygon_color;
			context.lineWidth = model.polygon_line_width;
			context.beginPath();
			context.moveTo(polygon.vertices[0].x, polygon.vertices[0].y);

			for (let i = 1; i < polygon.sides; i++) {
				context.lineTo(polygon.vertices[i].x, polygon.vertices[i].y);
			}

			context.closePath();
			context.stroke();
		}
	}

	function update() {
		points = chaos.moves(Math.min(model.speed, model.points_limit - chaos.counter));

		if (chaos.counter >= model.points_limit) {
			pause();
		}
	}

	function draw({ context }: RenderArguments) {
		for (const { position, verticeIndex } of points) {
			context.fillStyle = model.points_color_wheel
				? colorWheel[verticeIndex]
				: model.points_color;

			context.beginPath();
			context.arc(position.x, position.y, model.point_scale, 0, 2 * Math.PI, false);
			context.closePath();
			context.fill();
		}

		points = [];
	}

	function configure(changes: Partial<Model>): ConfigureAction {
		// A new, empty rule has no effect on the generated points.
		if (changes.restrictions) {
			const next = getRestrictions(changes.restrictions, model.polygon_sides);

			if (JSON.stringify(next) !== JSON.stringify(distances)) {
				return "restart";
			}
		}

		return Object.keys(changes).every(key => [ "point_scale", "points_color", "restrictions", "speed" ].includes(key))
			? "live"
			: "restart";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
