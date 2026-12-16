import { expect, test } from "vitest";

import { sensorSize } from "./sensor-size";

test("scales both dimensions relative to the 35 mm frame", () => {
	expect(sensorSize(1)).toStrictEqual({
		height: 24,
		width: 36
	});
	expect(sensorSize(1.5)).toStrictEqual({
		height: 16,
		width: 24
	});
	expect(sensorSize(6)).toStrictEqual({
		height: 4,
		width: 6
	});
});
