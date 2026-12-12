import { Chaos, createPolygon } from "chaos-game";
import { type Renderer, type SketchConstructor, useSketch } from "sketch";

import { getRestrictions, useModel } from "../lib";

export const sketch: SketchConstructor = () => () => {
	const { model } = useModel();
	const { handlePlayState } = useSketch();

	let chaos: Chaos;
	let colorWheel: string[];

	const setup: Renderer = ({ context, height, width }) => {
		context.translate(width / 2, height / 2);

		const polygon = createPolygon(
			model.polygon_sides,
			model.polygon_scale * Math.min(height, width),
			{ angle: model.polygon_origin_theta / 180 * Math.PI }
		);

		chaos = new Chaos(polygon, {
			distances: getRestrictions(model.restrictions, polygon.sides),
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
	};

	const draw: Renderer = ({ context }) => {
		const count = Math.min(model.speed, model.points_limit - chaos.counter);

		for (const { position, verticeIndex } of chaos.moves(count)) {
			context.fillStyle = model.points_color_wheel
				? colorWheel[verticeIndex]
				: model.points_color;

			context.beginPath();
			context.arc(position.x, position.y, model.point_scale, 0, 2 * Math.PI, false);
			context.closePath();
			context.fill();
		}

		if (chaos.counter >= model.points_limit) {
			handlePlayState(false);
		}
	};

	return {
		draw,
		setup
	};
};
