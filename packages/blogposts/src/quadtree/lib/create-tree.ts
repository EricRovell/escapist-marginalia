import { QuadTree, Rectangle } from "quadtree";

import type { Point } from "quadtree";

import { GRID_SIZE } from "../consts";

export function createTree(points: readonly Point[], capacity = 4) {
	const tree = new QuadTree(capacity, new Rectangle(0, 0, GRID_SIZE, GRID_SIZE));

	for (const point of points) {
		tree.insert(point);
	}

	return tree;
}
