import { clamp } from "utils/math";

import type { VerticeRestrictionRule } from "chaos-game";

export function parseDistances(input: string, sides: number) {
	const values = input.split(",")
		.map(value => value.trim())
		.filter(Boolean)
		.map(Number)
		.filter(Number.isInteger)
		.map(value => clamp(value, 0, sides));

	return [ ...new Set(values) ];
}

export function getRestrictions(rules: VerticeRestrictionRule[], sides: number) {
	// A full turn and zero refer to the same vertex, including for forbidden distances.
	return rules
		.filter(rule => rule.values.length > 0)
		.map(rule => ({
			...rule,
			values: rule.values.map(value => value % sides)
		}));
}
