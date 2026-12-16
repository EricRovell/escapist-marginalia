import { DEFAULT_MODEL } from "../consts";

import type { ColorModelHSL, ColorStringHSL } from "../../../types";

export const toColorString = (value = DEFAULT_MODEL, opaque = false): ColorStringHSL => {
	if (opaque) {
		return `hsl(${value.h}deg ${value.s}% ${value.l}%)`;
	}

	return `hsl(${value.h}deg ${value.s}% ${value.l}% / ${value.o}%)`;
};

/**
 * Matches the HSL color functional whitespace syntax string:
 *
 * `hsl(<hue> <percentage> <percentage> [/ <alpha-value>])`
 */
const colorMatcher = /^hsl\(\s*([+-]?\d*\.?\d+)(deg|rad|grad|turn)?\s+([+-]?\d*\.?\d+)%\s+([+-]?\d*\.?\d+)%\s*(?:\/\s*([+-]?\d*\.?\d+)(%)?\s*)?\)$/i;

export const parseColorString = (input: ColorStringHSL): ColorModelHSL => {
	const match = colorMatcher.exec(input);

	if (!match) {
		return DEFAULT_MODEL;
	}

	return {
		h: Number(match[1]),
		l: Number(match[4]),
		o: match[5] ? Number(match[5]) : 100,
		s: Number(match[3])
	};
};
