import type { Radix } from "@ericrovell/radix";

export function conversionStages(value: Radix) {
	let remaining = value.decimal;

	return [ ...value ].reverse().filter(([ digit ]) => digit !== 0).map(([ digit, power ]) => {
		const current = remaining;
		remaining -= digit * value.radix ** power;

		return {
			current,
			digit,
			power,
			remaining
		};
	});
}
