import { afterEach, describe, expect, it, test, vi } from "vitest";

import { Chaos } from "./chaos";
import { createPolygon } from "./polygon";

test("keeps a fixed-distance walk finite when the same vertex is chosen after landing on it", () => {
	const polygon = createPolygon(4, 180, { angle: -Math.PI / 4 });
	let choice = 0;
	const chaos = new Chaos(polygon, {
		random: () => choice,
		step: {
			factor: false,
			value: 180
		}
	});

	expect(chaos.move().position).toStrictEqual(polygon.vertices[0]);
	expect(chaos.move().position).toStrictEqual(polygon.vertices[0]);
	choice = 0.25;
	const next = chaos.move().position;
	expect(Math.hypot(next.x - 180, next.y)).toBeCloseTo(180);
});

describe("Chaos random source", () => {
	afterEach(() => vi.restoreAllMocks());

	it("uses the supplied source without consuming global randomness", () => {
		const random = vi.spyOn(Math, "random");

		const chaos = new Chaos(createPolygon(3, 100), { random: () => 0.99 });

		expect(chaos.moves(3).map(move => move.verticeIndex)).toStrictEqual([ 2, 2, 2 ]);
		expect(random).not.toHaveBeenCalled();
	});

	it("uses the supplied source for restricted choices", () => {
		const chaos = new Chaos(createPolygon(3, 100), {
			distances: [ {
				index: -1,
				values: [ 1 ]
			} ],
			random: () => 0
		});

		expect(chaos.moves(4).map(move => move.verticeIndex)).toStrictEqual([ 1, 2, 0, 1 ]);
	});

	it("uses the supplied source when empty restrictions fall back to any vertex", () => {
		const chaos = new Chaos(createPolygon(3, 100), {
			distances: [ {
				index: -1,
				values: []
			} ],
			random: () => 0.99
		});

		expect(chaos.move().verticeIndex).toBe(2);
	});

	it("defaults to Math.random for existing callers", () => {
		vi.spyOn(Math, "random").mockReturnValue(0.99);

		const chaos = new Chaos(createPolygon(3, 100));

		expect(chaos.move().verticeIndex).toBe(2);
	});
});
