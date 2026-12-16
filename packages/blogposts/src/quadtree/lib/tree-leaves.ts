import type { QuadTree } from "quadtree";

export function treeLeaves(tree: QuadTree): QuadTree[] {
	return tree.hasChildren ? tree.quadrants.flatMap(treeLeaves) : [ tree ];
}
