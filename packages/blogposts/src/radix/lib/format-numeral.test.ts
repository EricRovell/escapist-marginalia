import { radix } from "@ericrovell/radix";
import { expect, test } from "vitest";

import { formatNumeral } from "./format-numeral";

test("uses uppercase letters through base 36 and separates higher digits", () => {
	expect(formatNumeral(radix(0).setRadix(2))).toBe("0");
	expect(formatNumeral(radix(255).setRadix(16))).toBe("FF");
	expect(formatNumeral(radix(71).setRadix(36))).toBe("1Z");
	expect(formatNumeral(radix(255).setRadix(64))).toBe("[3, 63]");
});
