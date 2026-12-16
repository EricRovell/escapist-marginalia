import { expect, test } from "vitest";

import { randomRestrictions } from "./random-restrictions";

test("forbids offsets from both choices while leaving a possible next vertex", () => {
	for (let sides = 3; sides <= 10; sides++) {
		const { last, penultimate } = randomRestrictions(sides);

		expect(last.length + penultimate.length).toBeLessThan(sides);

		for (const set of [ last, penultimate ]) {
			expect(set.length).toBeGreaterThan(0);
			expect(new Set(set).size).toBe(set.length);
			expect(Math.min(...set)).toBeGreaterThanOrEqual(1);
			expect(Math.max(...set)).toBeLessThanOrEqual(sides);
		}
	}
});
