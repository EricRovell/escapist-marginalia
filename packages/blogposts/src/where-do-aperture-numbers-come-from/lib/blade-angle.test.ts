import { expect, test } from "vitest";

import { CLOSED_ANGLE, OPEN_ANGLE } from "../consts";
import { bladeAngle } from "./blade-angle";

test("halves the opening area with every full stop", () => {
	expect(bladeAngle(0)).toBe(OPEN_ANGLE);

	for (let stop = 1; stop <= 4; stop++) {
		const radius = CLOSED_ANGLE - bladeAngle(stop);
		const previous = CLOSED_ANGLE - bladeAngle(stop - 1);
		expect(radius ** 2).toBeCloseTo(previous ** 2 / 2);
	}
});
