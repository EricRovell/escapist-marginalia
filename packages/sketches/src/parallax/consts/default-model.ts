import type { Model, View } from "../types";

export const FPS = 30;

export const DEFAULT_VIEW: View = {
	panX: 0,
	panY: 0,
	pitch: 0,
	yaw: 0,
	zoom: 1
};

export const DEFAULT_MODEL: Model = {
	background: "hsl(35deg 16% 85%)",
	color: "hsl(230.4deg 52% 30.4% / 19.6%)",
	diameter: 20,
	dots: 5,
	layers: 10,
	size: 180,
	spacing: 60,
	speed: 2
};

export const MODEL_RESTRICTIONS = {
	diameter: {
		max: 50,
		min: 4,
		step: 1
	},
	dots: {
		max: 20,
		min: 1,
		step: 1
	},
	layers: {
		max: 20,
		min: 1,
		step: 1
	},
	size: {
		max: 240,
		min: 80,
		step: 5
	},
	spacing: {
		max: 120,
		min: 5,
		step: 5
	},
	speed: {
		max: 5,
		min: 0.1,
		step: 0.1
	}
} as const;
