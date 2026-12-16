import { expect, test } from "vitest";

import { equivalentCropFactor } from "./equivalent-crop-factor";

test("computes the crop factor for an alternative focal length to one decimal place", () => {
	expect(equivalentCropFactor(50, 1.6, 32)).toBe(2.5);
	expect(equivalentCropFactor(35, 1, 50)).toBe(0.7);
	expect(equivalentCropFactor(16, 1, 120)).toBe(0.1);
});
