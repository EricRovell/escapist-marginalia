import { Point } from "quadtree";

import { GRID_SIZE } from "../consts";
import { createTree } from "./create-tree";

// One point per cell with capacity one makes the tree split uniformly.
export function depthTree(depth: number) {
	const side = 2 ** (depth - 1);
	const step = GRID_SIZE / side;
	const centers = Array.from({ length: side * side }, (_, index) => new Point(
		(index % side + 0.5) * step,
		(Math.floor(index / side) + 0.5) * step
	));

	return createTree(centers, 1);
}
