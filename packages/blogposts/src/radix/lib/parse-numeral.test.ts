import { expect, test } from "vitest";

import { parseNumeral } from "./parse-numeral";

test("decodes the whole numeral in its own base, including zero and mixed case letters", () => {
	expect(parseNumeral("0", 2)?.decimal).toBe(0);
	expect(parseNumeral("01011", 2)?.decimal).toBe(11);
	expect(parseNumeral("Ff", 16)?.decimal).toBe(255);
	expect(parseNumeral("Z", 36)?.decimal).toBe(35);
});

test("rejects malformed or out-of-base digits instead of returning a partial value", () => {
	expect(parseNumeral("", 10)).toBeUndefined();
	expect(parseNumeral("1012", 2)).toBeUndefined();
	expect(parseNumeral("G", 16)).toBeUndefined();
	expect(parseNumeral("1.2", 10)).toBeUndefined();
	expect(parseNumeral("-3", 10)).toBeUndefined();
	expect(parseNumeral("10", 2.5)).toBeUndefined();
	expect(parseNumeral("10", 37)).toBeUndefined();
});
