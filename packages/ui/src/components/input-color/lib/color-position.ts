import { round } from "utils/math";

import type { ColorModelHSL } from "../../../types";

// The white-to-hue gradient shaded with black uses HSV coordinates.
export function getColorPosition({ l, s }: Pick<ColorModelHSL, "l" | "s">) {
	const halfChroma = Math.min(l, 100 - l) * s / 100;
	const brightness = l + halfChroma;

	return {
		brightness,
		saturation: brightness === 0 ? 200 * s / (100 + s) : 200 * halfChroma / brightness
	};
}

export function getColorChannels(saturation: number, brightness: number) {
	const halfChroma = brightness * saturation / 200;
	const l = brightness - halfChroma;
	// Cancel brightness from the ratio at low lightness so the cursor can
	// still move horizontally along the black edge.
	const s = l <= 50
		? 100 * saturation / (200 - saturation)
		: l === 100 ? 0 : 100 * halfChroma / (100 - l);

	return {
		l: round(l, 2),
		s: round(s, 2)
	};
}
