import { FULL_STOPS } from "../consts";
import { fNumber } from "./f-number";

export function createScale(from: number, to: number, divisions = 1) {
	return Array.from({ length: (to - from) * divisions + 1 }, (_, index) => {
		const stop = from + Math.floor(index / divisions);
		const fraction = index % divisions;
		const value = fNumber(stop + fraction / divisions);

		return {
			fraction,
			label: fraction === 0 ? String(FULL_STOPS[stop]) : value.toPrecision(2),
			stop,
			value: value.toPrecision(4)
		};
	});
}
