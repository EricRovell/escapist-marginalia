import { round } from "utils/math";

export function equivalentFocalLength(focalLength: number, cropFactor: number, targetCropFactor: number) {
	return round(focalLength * cropFactor / targetCropFactor);
}
