import { expect, test } from "vitest";

import { createScale } from "./create-scale";

test("distinguishes camera markings from the calculated powers of root two", () => {
	const scale = createScale(0, 12);
	expect(scale.map(item => item.label)).toStrictEqual([
		"1", "1.4", "2", "2.8", "4", "5.6", "8", "11", "16", "22", "32", "45", "64"
	]);
	expect(scale[7].value).toBe("11.31");
});

test("includes each endpoint just once when subdividing adjacent stops", () => {
	const scale = createScale(3, 5, 3);
	expect(scale.map(item => item.fraction)).toStrictEqual([ 0, 1, 2, 0, 1, 2, 0 ]);
	expect(scale.map(item => item.value)).toStrictEqual([
		"2.828", "3.175", "3.564", "4.000", "4.490", "5.040", "5.657"
	]);
});
