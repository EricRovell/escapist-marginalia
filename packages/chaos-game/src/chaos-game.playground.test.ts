import { createRandom } from "@escapist/storybook";
import { expect, test, vi } from "vitest";

import { createChaosPlayground } from "./chaos-game.playground";

test("plots each seeded batch once and pauses at the point limit", () => {
	const model = {
		coefficient: 0.5,
		color: "white",
		colorByVertex: true,
		distance: 30,
		factor: true,
		pointLimit: 5,
		pointSize: 1,
		pointsPerFrame: 2,
		restrictions: [],
		rotation: 0,
		seed: 42,
		showPath: true,
		showPolygon: false,
		sides: 3
	};
	const pause = vi.fn();
	const report = vi.fn();
	const sketch = createChaosPlayground(model, {
		createRandom,
		pause,
		report
	});
	const context = {
		arc: vi.fn(),
		beginPath: vi.fn(),
		fill: vi.fn(),
		fillRect: vi.fn(),
		lineTo: vi.fn(),
		moveTo: vi.fn(),
		stroke: vi.fn(),
		translate: vi.fn()
	};
	const frame = {
		context: context as unknown as CanvasRenderingContext2D,
		deltaTime: 1000 / 60,
		elapsedTime: 0,
		frame: 0,
		height: 200,
		width: 400
	};
	sketch.setup?.(frame);
	sketch.draw?.(frame);
	expect(report).toHaveBeenCalledExactlyOnceWith(0, null);
	expect(context.arc).not.toHaveBeenCalled();

	sketch.update?.(frame);
	sketch.draw?.(frame);
	sketch.draw?.(frame);
	expect(context.arc).toHaveBeenCalledTimes(2);
	expect(context.moveTo).toHaveBeenNthCalledWith(1, 0, 0);
	expect(pause).not.toHaveBeenCalled();

	model.pointsPerFrame = 4;
	expect(sketch.configure?.({ pointsPerFrame: 4 })).toBe("live");
	sketch.update?.(frame);
	sketch.draw?.(frame);
	expect(context.arc).toHaveBeenCalledTimes(5);
	expect(context.moveTo.mock.calls[2]).toStrictEqual(context.lineTo.mock.calls[1]);
	expect(report).toHaveBeenLastCalledWith(5, expect.any(Number));
	expect(pause).toHaveBeenCalledOnce();

	const first = context.arc.mock.calls[0];
	sketch.setup?.(frame);
	sketch.update?.(frame);
	sketch.draw?.(frame);
	expect(context.arc.mock.calls[5]).toStrictEqual(first);
	expect(sketch.configure?.({ seed: 7 })).toBe("restart");
});
