import { Point } from "quadtree";
import { clamp } from "utils/math";

import { GRID_SIZE } from "../consts";

export function gridPosition(event: PointerEvent, grid: SVGSVGElement) {
	const { height, left, top, width } = grid.getBoundingClientRect();

	return new Point(
		clamp((event.clientX - left) / width) * GRID_SIZE,
		clamp((event.clientY - top) / height) * GRID_SIZE
	);
}
