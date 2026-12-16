import { radix } from "@ericrovell/radix";
import { expect, test } from "vitest";

import { conversionStages } from "./conversion-stages";

test("subtracts the largest available groups and skips unused powers", () => {
	expect(conversionStages(radix(87).setRadix(3))).toStrictEqual([
		{
			current: 87,
			digit: 1,
			power: 4,
			remaining: 6
		},
		{
			current: 6,
			digit: 2,
			power: 1,
			remaining: 0
		}
	]);
	expect(conversionStages(radix(0))).toStrictEqual([]);
});
