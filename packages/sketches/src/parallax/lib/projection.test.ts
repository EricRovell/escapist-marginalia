import { describe, expect, it } from "vitest";

import { DEFAULT_MODEL, DEFAULT_VIEW, MODEL_RESTRICTIONS } from "../consts";
import { Projection } from "./projection";

describe("Parallax perspective", () => {
	it("centers nested diamonds with the original near and far scale ratio", () => {
		const { planes, x, y } = new Projection({
			height: 600,
			model: DEFAULT_MODEL,
			view: DEFAULT_VIEW,
			width: 800
		});
		const far = planes[0].corners;
		const near = planes[9].corners;
		expect(x).toBe(400);
		expect(y).toBe(300);
		expect(far[0].x).toBe(0);
		expect(far[1].y).toBe(0);
		expect(near[1].x / far[1].x).toBeCloseTo(800 / 260);
	});

	it("paints the opposite end last after orbiting behind the stack", () => {
		const { planes } = new Projection({
			height: 800,
			model: DEFAULT_MODEL,
			view: {
				...DEFAULT_VIEW,
				yaw: Math.PI
			},
			width: 600
		});

		expect(planes[0].index).toBe(9);
		expect(planes[9].index).toBe(0);
	});

	it("fits a tilted stack into a narrow canvas at the largest settings", () => {
		const { planes, scale, x, y } = new Projection({
			height: 600,
			model: {
				...DEFAULT_MODEL,
				layers: MODEL_RESTRICTIONS.layers.max,
				size: MODEL_RESTRICTIONS.size.max,
				spacing: MODEL_RESTRICTIONS.spacing.max
			},
			view: {
				...DEFAULT_VIEW,
				pitch: -0.5,
				yaw: 0.9
			},
			width: 320
		});

		for (const { corners } of planes) {
			for (const corner of corners) {
				expect(x + corner.x * scale).toBeGreaterThan(0);
				expect(x + corner.x * scale).toBeLessThan(320);
				expect(y + corner.y * scale).toBeGreaterThan(0);
				expect(y + corner.y * scale).toBeLessThan(600);
			}
		}
	});
});
