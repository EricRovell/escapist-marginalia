import { expect, test } from "vitest";

import { getColorChannels, getColorPosition } from "./color-position";

test.each([
	[ 0, 100, 0, 100 ],
	[ 50, 100, 100, 75 ],
	[ 100, 100, 100, 50 ],
	[ 50, 50, 33.33, 37.5 ],
	[ 100, 0, 100, 0 ]
])("converts the color area point (%i, %i) to HSL and back", (saturation, brightness, s, l) => {
	const channels = {
		l,
		s
	};
	expect(getColorChannels(saturation, brightness)).toStrictEqual(channels);

	const position = getColorPosition(channels);
	expect(position.saturation).toBeCloseTo(saturation, 2);
	expect(position.brightness).toBeCloseTo(brightness, 2);
});
