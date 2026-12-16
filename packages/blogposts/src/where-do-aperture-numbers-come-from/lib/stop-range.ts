import { clamp } from "utils/math";

import { MAX_STOP } from "../consts";

export function stopRange(start: number, end: number) {
	const from = clamp(Math.trunc(start), 0, MAX_STOP - 1);
	const to = clamp(Math.trunc(end), from + 1, MAX_STOP);

	return {
		from,
		to
	};
}
