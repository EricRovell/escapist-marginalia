import { afterEach, describe, expect, it, vi } from "vitest";

import { Chaos } from "./chaos";
import { createPolygon } from "./polygon";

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
