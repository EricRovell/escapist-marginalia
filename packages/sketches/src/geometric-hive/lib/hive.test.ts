import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_MODEL } from "../consts";
import { createHive } from "./hive";

const model = {
	...DEFAULT_MODEL,
	particle_size: 10,
	particle_speed_base: 0.25
};

describe("Geometric Hive", () => {
	afterEach(() => vi.restoreAllMocks());

	it("fills the top-left corner and waits for arrival before opening the next gap", () => {
		vi.spyOn(Math, "random").mockReturnValueOnce(0.99).mockReturnValue(0);
		const hive = createHive(30, 10, model);
		const [ first, second ] = hive.particles;

		hive.step();
		expect(first.position.x).toBe(7.5);

		for (let i = 0; i < 20 && first.position.x > 0; i++) {
			hive.step();
			expect(second.position.x).toBe(20);
		}

		expect(first.position.x).toBe(0);
		hive.step();
		expect(first.position.x).toBe(0);
		expect(second.position.x).toBe(17.5);
	});

	it("allows diagonal moves and reserves a moving particle for one gap", () => {
		vi.spyOn(Math, "random")
			.mockReturnValueOnce(0.99)
			.mockReturnValueOnce(0.99)
			.mockReturnValueOnce(0.99)
			.mockReturnValue(0);
		const hive = createHive(20, 20, model);

		hive.step();
		expect(hive.particles).toHaveLength(1);
		expect(hive.particles[0].position).toStrictEqual({
			x: 7.5,
			y: 7.5
		});
	});

	it("keeps cell sizes and speeds independent across sketches", () => {
		const random = vi.spyOn(Math, "random").mockReturnValue(0);
		random.mockReturnValueOnce(0.99);
		const small = createHive(20, 10, model);
		random.mockReturnValueOnce(0.99);
		const large = createHive(40, 20, {
			...model,
			particle_size: 20,
			particle_speed_base: 0.1
		});

		small.step();
		large.step();
		expect(small.particles[0].position.x).toBe(7.5);
		expect(large.particles[0].position.x).toBe(18);
	});
});
