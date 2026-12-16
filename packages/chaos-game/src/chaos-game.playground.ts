import type { ConfigurableSketch, ConfigureAction, RenderArguments, SketchPlayback } from "sketch";

import { Chaos, createPolygon } from "./index";

import type { Coords, Move, VerticeRestrictionRule } from "./index";

export interface PlaygroundParams {
	coefficient: number;
	color: string;
	colorByVertex: boolean;
	distance: number;
	factor: boolean;
	pointLimit: number;
	pointSize: number;
	pointsPerFrame: number;
	restrictions: VerticeRestrictionRule[];
	rotation: number;
	seed: number;
	showPath: boolean;
	showPolygon: boolean;
	sides: number;
}

interface PlaygroundOptions extends Pick<SketchPlayback, "pause"> {
	createRandom: (seed: number) => () => number;
	report: (plotted: number, lastVertex: null | number) => void;
}

export function createChaosPlayground(settings: PlaygroundParams, { createRandom, pause, report }: PlaygroundOptions): ConfigurableSketch<PlaygroundParams> {
	let chaos: Chaos;
	let previous: Coords;
	let points: Move[] = [];

	function setup({ context, height, width }: RenderArguments) {
		const polygon = createPolygon(settings.sides, Math.min(width, height) * 0.43, { angle: settings.rotation * Math.PI / 180 });
		chaos = new Chaos(polygon, {
			distances: settings.restrictions,
			random: createRandom(settings.seed),
			step: {
				factor: settings.factor,
				value: settings.factor ? settings.coefficient : settings.distance
			}
		});
		points = [];
		report(0, null);
		context.fillStyle = "#0f172a";
		context.fillRect(0, 0, width, height);
		context.translate(width / 2, height / 2);

		if (settings.showPolygon) {
			context.strokeStyle = "rgb(203 213 225 / 45%)";
			context.lineWidth = 1;
			context.beginPath();

			for (const [ index, vertex ] of polygon.vertices.entries()) {
				if (index === 0) {
					context.moveTo(vertex.x, vertex.y);
				} else {
					context.lineTo(vertex.x, vertex.y);
				}
			}

			context.closePath();
			context.stroke();
		}
	}

	function update() {
		previous = chaos.position;
		points = chaos.moves(Math.min(settings.pointsPerFrame, settings.pointLimit - chaos.counter));
		report(chaos.counter, chaos.moveData.verticeIndex + 1);

		if (chaos.counter >= settings.pointLimit) {
			pause();
		}
	}

	function draw({ context }: RenderArguments) {
		for (const { position, verticeIndex } of points) {
			if (settings.showPath) {
				context.strokeStyle = "rgb(125 211 252 / 25%)";
				context.lineWidth = 0.75;
				context.beginPath();
				context.moveTo(previous.x, previous.y);
				context.lineTo(position.x, position.y);
				context.stroke();
			}

			context.fillStyle = settings.colorByVertex ? `hsl(${verticeIndex * 360 / settings.sides} 80% 70%)` : settings.color;
			context.beginPath();
			context.arc(position.x, position.y, settings.pointSize, 0, Math.PI * 2);
			context.fill();
			previous = position;
		}

		points = [];
	}

	function configure(changes: Partial<PlaygroundParams>): ConfigureAction {
		return Object.keys(changes).every(key => key === "pointsPerFrame") ? "live" : "restart";
	}

	return {
		configure,
		draw,
		setup,
		update
	};
}
