import type { Model, View } from "../types";

export const DEFAULT_VIEW: View = {
	panX: 0,
	panY: 0,
	zoom: 1
};

export const DEFAULT_MODEL: Model = {
	background: "hsl(0deg 0% 100%)",
	color: "hsl(240deg 43% 41%)",
	count: 5000,
	pointSize: 0.5
};

export const MODEL_RESTRICTIONS = {
	count: {
		max: 50_000,
		min: 100,
		step: 100
	},
	pointSize: {
		max: 1,
		min: 0.1,
		step: 0.05
	}
} as const;
