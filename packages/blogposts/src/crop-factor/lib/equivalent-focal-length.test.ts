import { expect, test } from "vitest";

import { equivalentFocalLength } from "./equivalent-focal-length";

test("matches the field of view of another sensor, rounded to millimeters", () => {
	expect(equivalentFocalLength(50, 1.6, 1)).toBe(80);
	expect(equivalentFocalLength(50, 1.6, 2)).toBe(40);
	expect(equivalentFocalLength(35, 1, 1.5)).toBe(23);
});
