import { CLOSED_ANGLE, OPEN_ANGLE } from "../consts";
import { fNumber } from "./f-number";

// Each full stop halves the area of the opening, so its radius scales by 1/√2.
export function bladeAngle(stopsFromOpen: number) {
	return CLOSED_ANGLE - (CLOSED_ANGLE - OPEN_ANGLE) / fNumber(stopsFromOpen);
}
