import { afterEach, describe, expect, it, vi } from "vitest";

import { AttractorField } from "./attractor-field";

const model = {
	attractors: 1,
	lifetime: 10,
	particles: 2
};

describe("Attractor field", () => {
	afterEach(() => vi.restoreAllMocks());

	it("starts with stationary trails and records the last position on each step", () => {
		vi.spyOn(Math, "random").mockReturnValue(0.5);
		const field = new AttractorField(model);
		field.initialize(200, 100);
		expect(field.trails).toHaveLength(2);
		const [ trail ] = field.trails;
		expect(trail.particle).toMatchObject({
			lifetime: 5,
			x: trail.x,
			y: trail.y
		});
		field.step();
		const { x, y } = trail.particle;
		expect([ x, y ]).not.toStrictEqual([ trail.x, trail.y ]);
		expect(trail.particle.lifetime).toBe(4);
		field.step();
		expect([ trail.x, trail.y ]).toStrictEqual([ x, y ]);
		expect(trail.particle.lifetime).toBe(3);
	});

	it("starts a fresh segment at the respawn position and advances it once", () => {
		const random = vi.spyOn(Math, "random").mockReturnValue(0);
		const field = new AttractorField(model);
		field.initialize(200, 100);
		const [ trail ] = field.trails;
		const expired = trail.particle;
		expect(expired.lifetime).toBe(0);
		random.mockReturnValue(0.5);
		field.step();
		expect(trail.particle).not.toBe(expired);
		expect([ trail.x, trail.y ]).toStrictEqual([ 100, 50 ]);
		expect(trail.particle.lifetime).toBe(9);
	});

	it("resets the field to its new bounds on resize", () => {
		vi.spyOn(Math, "random").mockReturnValue(0.5);
		const field = new AttractorField(model);
		field.initialize(200, 100);
		field.step();
		field.initialize(400, 300);
		expect(field.trails).toHaveLength(2);

		for (const { particle, x, y } of field.trails) {
			expect([ x, y ]).toStrictEqual([ 200, 150 ]);
			expect([ particle.x, particle.y ]).toStrictEqual([ x, y ]);
		}
	});
});
