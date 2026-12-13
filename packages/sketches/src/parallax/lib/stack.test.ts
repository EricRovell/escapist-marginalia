import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_MODEL, FPS, MODEL_RESTRICTIONS } from "../consts";
import { Stack } from "./stack";

describe("Parallax dots", () => {
	afterEach(() => vi.restoreAllMocks());

	it("starts each dot at the center and moves at the reference frame rate", () => {
		vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.75);
		const stack = new Stack(DEFAULT_MODEL);
		stack.step(0);
		const dot = stack.layers[0][0];
		expect(stack.layers).toHaveLength(10);
		expect(stack.layers[0]).toHaveLength(5);
		expect(dot.x).toBe(0);
		expect(dot.y).toBe(0);

		stack.step(1000 / FPS);
		expect(dot.x * 80).toBeCloseTo(-2);
		expect(dot.y * 80).toBeCloseTo(1);
		expect(stack.layers[1][0].x * 80).toBeCloseTo(1);
	});

	it("reflects only the axis that hits a wall and preserves overshoot", () => {
		vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValue(0.75);
		const stack = new Stack(DEFAULT_MODEL);

		for (let i = 0; i < 14; i++) {
			stack.step(100);
		}

		const dot = stack.layers[0][0];
		expect(dot.x * 80).toBeCloseTo(-76);
		expect(dot.y * 80).toBeCloseTo(42);
		stack.step(100);
		expect(dot.x * 80).toBeCloseTo(-70);
		expect(dot.y * 80).toBeCloseTo(45);
	});

	it("keeps existing dots in bounds when changing the stack during playback", () => {
		vi.spyOn(Math, "random").mockReturnValue(0);
		const model = { ...DEFAULT_MODEL };
		const stack = new Stack(model);
		stack.step(100);
		const dot = stack.layers[0][0];
		model.size = MODEL_RESTRICTIONS.size.min;
		model.diameter = MODEL_RESTRICTIONS.diameter.max;
		model.speed = MODEL_RESTRICTIONS.speed.max;
		model.dots++;
		model.layers--;
		stack.step(0);
		expect(stack.layers).toHaveLength(model.layers);
		expect(stack.layers[0]).toHaveLength(model.dots);
		expect(stack.layers[0][0]).toBe(dot);
		expect(dot.x * 80).toBeCloseTo(-6);

		stack.step(100);
		expect(Math.abs(dot.x)).toBeLessThan(1);
		expect(Math.abs(dot.y)).toBeLessThan(1);
	});
});
