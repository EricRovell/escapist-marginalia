import { Circle, Rectangle } from "quadtree";
import { clamp } from "utils/math";

import type { Point } from "quadtree";

import { GRID_SIZE } from "../consts";

type RegionSize = { height: number; width: number } | { radius: number };

export function queryRegion(center: Point, size: RegionSize) {
	if ("radius" in size) {
		return new Circle(
			clamp(center.x, size.radius, GRID_SIZE - size.radius),
			clamp(center.y, size.radius, GRID_SIZE - size.radius),
			size.radius
		);
	}

	return new Rectangle(
		clamp(center.x - size.width / 2, 0, GRID_SIZE - size.width),
		clamp(center.y - size.height / 2, 0, GRID_SIZE - size.height),
		size.width,
		size.height
	);
}
