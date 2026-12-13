import { Chaos, createPolygon } from "chaos-game";
import { describe, expect, it } from "vitest";

import { getRestrictions, parseDistances } from "./chaos-game-restrictions";

describe("Chaos Game vertex rules", () => {
	it("ignores incomplete and fractional distances and removes duplicates", () => {
		expect(parseDistances("0, 1, ,2.5, 1, invalid, 4,", 4)).toStrictEqual([ 0, 1, 4 ]);
		expect(parseDistances("", 3)).toStrictEqual([]);
	});

	it("keeps an existing rule active while a new row is empty", () => {
		const distances = getRestrictions([ {
			index: -1,
			values: [ 1 ]
		}, {
			index: -2,
			values: []
		} ], 3);

		const chaos = new Chaos(createPolygon(3, 100), {
			distances,
			random: () => 0
		});

		expect(chaos.moves(3).map(move => move.verticeIndex)).toStrictEqual([ 1, 2, 0 ]);
	});

	it("treats a forbidden full turn as a ban on repeating the last vertex", () => {
		const distances = getRestrictions([ {
			forbidden: true,
			index: -1,
			values: [ 4 ]
		} ], 4);

		const chaos = new Chaos(createPolygon(4, 100), {
			distances,
			random: () => 0
		});

		expect(chaos.move().verticeIndex).toBe(1);
	});
});
