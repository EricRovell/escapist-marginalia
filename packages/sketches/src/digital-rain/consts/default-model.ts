import type { Model } from "../types";

export const CHARACTER_SETS = [
	{
		label: "DIGITS",
		range: [ 48, 57 ],
		type: "digits"
	},
	{
		label: "KATAKANA",
		range: [ 12449, 12538 ],
		type: "katakana"
	},
	{
		label: "MATH",
		range: [ 8704, 8959 ],
		type: "math"
	},
	{
		label: "UPPERCASE",
		range: [ 65, 90 ],
		type: "uppercase_letters"
	}
] as const;

export const DEFAULT_MODEL: Model = {
	background: "hsl(0deg 0% 0% / 10%)",
	chars: CHARACTER_SETS.map(set => set.type),
	color: "hsl(120deg 100% 50%)",
	depth: 0.25,
	distributed: true,
	random_colors: false,
	scale: 8
};

export const MODEL_RESTRICTIONS = {
	depth: {
		max: 1,
		min: 0.01,
		step: 0.01
	},
	scale: {
		max: 25,
		min: 1,
		step: 1
	}
} as const;
