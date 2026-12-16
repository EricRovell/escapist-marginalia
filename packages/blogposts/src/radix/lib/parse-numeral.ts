import { radix } from "@ericrovell/radix";

import { DIGITS } from "../consts";

export function parseNumeral(input: string, base: number) {
	if (!Number.isInteger(base) || base < 2 || base > DIGITS.length || !/^[0-9a-z]+$/i.test(input)) {
		return;
	}

	const digits = Array.from(input.toUpperCase(), digit => DIGITS.indexOf(digit));
	const value = radix(digits, base);

	return value.valid ? value : undefined;
}
