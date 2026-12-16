import { describe, expect, it } from "vitest";

import { createPrimePoints } from "./prime-points";

describe("polar primes", () => {
	it("uses each prime as both radius and angle in radians", () => {
		const points = createPrimePoints(5);
		expect(points.map(point => point.prime)).toStrictEqual([ 2, 3, 5, 7, 11 ]);

		for (const { prime, x, y } of points) {
			expect(Math.hypot(x, y)).toBeCloseTo(prime);
			expect(Math.atan2(y, x)).toBeCloseTo(prime - Math.round(prime / (2 * Math.PI)) * 2 * Math.PI);
		}
	});

	it("reaches the 5,000th and 50,000th primes at the expected indices", () => {
		const points = createPrimePoints(50_000);
		expect(points).toHaveLength(50_000);
		expect(points[4999].prime).toBe(48_611);
		expect(points[49_999].prime).toBe(611_953);
	});
});
