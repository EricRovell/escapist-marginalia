import { Point } from "quadtree";

import { GRID_SIZE, POINT_RADIUS, RANDOM_COUNT } from "../consts";

export function randomPoints(random = Math.random) {
	const margin = 2 * POINT_RADIUS;
	const coordinate = () => margin + random() * (GRID_SIZE - 2 * margin);

	return Array.from({ length: RANDOM_COUNT }, () => new Point(coordinate(), coordinate()));
}
