import type { Radix } from "@ericrovell/radix";

import { DIGITS } from "../consts";

export function formatNumeral(value: Radix) {
	if (value.radix > DIGITS.length) {
		return `[${value.toString(undefined, ", ")}]`;
	}

	return value.toString(digit => DIGITS[digit]);
}
