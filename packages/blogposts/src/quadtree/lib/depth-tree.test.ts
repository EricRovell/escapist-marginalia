import { expect, test } from "vitest";

import { GRID_SIZE, MAX_DEPTH } from "../consts";
import { depthTree } from "./depth-tree";
import { treeLeaves } from "./tree-leaves";

test("covers the plane with four times as many cells at each depth", () => {
	for (let depth = 1; depth <= MAX_DEPTH; depth++) {
		const leaves = treeLeaves(depthTree(depth));

		expect(leaves).toHaveLength(4 ** (depth - 1));
		expect(leaves.every(leaf => leaf.depth === depth)).toBe(true);
		expect(leaves.reduce((area, leaf) => area + leaf.width * leaf.height, 0)).toBe(GRID_SIZE ** 2);
	}
});
