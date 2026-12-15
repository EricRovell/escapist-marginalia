import type { Model } from "../types";

export const DEFAULT_MODEL: Model = {
	growth: 1000,
	lightness: 64.5,
	limit: 2000,
	maxDiameter: 15,
	minDiameter: 5,
	opacity: 75,
	rate: 200,
	saturation: 79,
	scale: 1,
	speed: 0.05
};

const diameter = {
	max: 30,
	min: 1,
	step: 1
};

const percent = {
	max: 100,
	min: 0,
	step: 1
};

export const MODEL_RESTRICTIONS = {
	growth: {
		max: 3000,
		min: 0,
		step: 50
	},
	lightness: {
		...percent,
		step: 0.5
	},
	limit: {
		max: 4000,
		min: 50,
		step: 50
	},
	maxDiameter: diameter,
	minDiameter: diameter,
	opacity: percent,
	rate: {
		max: 500,
		min: 0,
		step: 5
	},
	saturation: percent,
	scale: {
		max: 8,
		min: 0.1,
		step: 0.1
	},
	speed: {
		max: 0.5,
		min: 0,
		step: 0.01
	}
} as const;
