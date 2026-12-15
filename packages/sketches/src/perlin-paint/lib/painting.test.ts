import { describe, expect, it, vi } from "vitest";

import { DEFAULT_MODEL } from "../consts";
import { growth, Painting } from "./painting";

describe("Perlin Paint", () => {
	it("distributes births and color samples over active time across frame rates", () => {
		const painting = new Painting(DEFAULT_MODEL);
		painting.step(0);
		painting.step(4);
		expect(painting.circles).toHaveLength(0);
		painting.step(13);
		painting.step(3);

		const slower = new Painting(DEFAULT_MODEL);
		slower.step(20);
		expect(slower.circles).toHaveLength(4);
		expect(painting.circles).toHaveLength(4);

		for (const [ index, circle ] of painting.circles.entries()) {
			const birth = (index + 1) * 5;
			expect(circle.born).toBeCloseTo(birth);
			expect(circle.phase).toBeCloseTo(birth / 20000, 8);
			expect(slower.circles[index].born).toBeCloseTo(circle.born);
		}
	});

	it("holds each hue at its birth time and recolors existing marks on edits", () => {
		const model = {
			...DEFAULT_MODEL,
			rate: 0
		};
		const noise = vi.fn(() => 0.5);
		const painting = new Painting(model, noise);
		painting.step(100);
		painting.stamp(0.25, 0.6, false);
		expect(noise).toHaveBeenCalledExactlyOnceWith(0.25, 0.6, 0.005);
		const [ circle ] = painting.circles;
		expect(circle.color).toBe("hsl(270 79% 64.5%)");
		painting.step(100);
		expect(noise).toHaveBeenCalledOnce();

		model.scale = 2;
		model.saturation = 85;
		painting.refresh();
		expect(noise).toHaveBeenLastCalledWith(0.5, 1.2, 0.005);
		expect(circle.color).toBe("hsl(270 85% 64.5%)");
	});

	it("shares the limit between automatic and hand-painted marks and keeps the newest", () => {
		const model = {
			...DEFAULT_MODEL,
			limit: 3
		};
		const painting = new Painting(model);
		painting.step(40);
		expect(painting.circles.map(circle => circle.born)).toStrictEqual([ 30, 35, 40 ]);
		painting.stamp(0.5, 0.7, true);
		painting.stamp(-0.2, 0.7, true);
		painting.stamp(0.5, 1.1, true);
		expect(painting.circles).toHaveLength(3);
		expect(painting.circles[0].born).toBe(35);

		model.limit = 1;
		painting.refresh();
		expect(painting.circles).toHaveLength(1);
		const [ mark ] = painting.circles;
		expect(mark).toMatchObject({
			x: 0.5,
			y: 0.7
		});
		expect(growth(painting.time - mark.born, model.growth)).toBe(1);
	});

	it("matches the growth curve and supports instant paint", () => {
		expect(growth(0, 1000)).toBe(0);
		// At t = 0.5 the reference cubic has x = 0.15125 and y = 0.50375.
		expect(growth(151.25, 1000)).toBeCloseTo(0.50375, 3);
		expect(growth(1000, 1000)).toBe(1);
		expect(growth(2000, 1000)).toBe(1);
		expect(growth(0, 0)).toBe(1);
	});
});
