import { afterEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_MODEL } from "../consts";
import { Rain } from "./rain";

import type { Model } from "../types";

describe("Digital Rain", () => {
	afterEach(() => vi.restoreAllMocks());

	it("creates one drop per column and rebuilds the grid on resize", () => {
		vi.spyOn(Math, "random").mockReturnValue(0.5);
		const rain = new Rain({
			...DEFAULT_MODEL,
			scale: 10
		});
		rain.initialize(20, 40);
		expect(rain.drops).toHaveLength(3);
		expect(rain.drops.map(drop => drop.row)).toStrictEqual([ 3, 3, 3 ]);
		rain.step();
		rain.initialize(13, 10);
		expect(rain.drops.map(drop => drop.row)).toStrictEqual([ 1, 1 ]);
	});

	it("applies new symbols and colors to the next tick without resetting positions", () => {
		vi.spyOn(Math, "random").mockReturnValue(0.5);
		const model: Model = {
			...DEFAULT_MODEL,
			chars: [ "digits" ],
			scale: 10
		};
		const rain = new Rain(model);
		rain.initialize(8, 40);
		const [ drop ] = rain.drops;
		model.chars = [ "uppercase_letters" ];
		model.random_colors = true;
		rain.refreshCharacters();
		expect(drop).toStrictEqual({
			char: "5",
			color: model.color,
			row: 3
		});
		rain.step();
		expect(drop).toStrictEqual({
			char: "N",
			color: "#808080",
			row: 4
		});
	});

	it("wraps at the bottom and respects the distribution setting on early resets", () => {
		const random = vi.spyOn(Math, "random").mockReturnValue(0.5);
		const model = {
			...DEFAULT_MODEL,
			distributed: false,
			scale: 10
		};
		const rain = new Rain(model);
		rain.initialize(8, 40);
		const [ drop ] = rain.drops;
		rain.step();
		rain.step();
		expect(drop.row).toBe(5);
		rain.step();
		expect(drop.row).toBe(0);
		rain.step();
		expect(drop.row).toBe(1);

		model.distributed = true;
		random.mockReturnValueOnce(0);
		rain.step();
		expect(drop.row).toBe(3);
	});
});
