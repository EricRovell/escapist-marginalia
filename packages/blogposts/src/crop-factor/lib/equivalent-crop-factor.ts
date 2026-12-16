import { round } from "utils/math";

export function equivalentCropFactor(focalLength: number, cropFactor: number, targetFocalLength: number) {
	return round(focalLength * cropFactor / targetFocalLength, 1);
}
