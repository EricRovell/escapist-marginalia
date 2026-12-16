import { FULL_FRAME } from "../consts/sensors";

export function sensorSize(cropFactor: number) {
	return {
		height: FULL_FRAME.height / cropFactor,
		width: FULL_FRAME.width / cropFactor
	};
}
