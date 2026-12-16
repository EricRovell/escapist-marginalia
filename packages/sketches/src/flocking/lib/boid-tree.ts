import { Circle, Point, QuadTree, Rectangle } from "quadtree";

import type { Boid } from "./boid";

export function createBoidTree(boids: Boid[], capacity: number, width: number, height: number) {
	const tree = new QuadTree<Point<Boid>>(capacity, new Rectangle(0, 0, width, height));

	for (const boid of boids) {
		tree.insert(new Point(boid.position.x, boid.position.y, boid));
	}

	return tree;
}

export function queryBoids(tree: QuadTree<Point<Boid>>, boid: Boid, perception: number) {
	const range = new Circle(boid.position.x, boid.position.y, perception);
	const neighbours: Boid[] = [];

	for (const point of tree.query(range)) {
		if (point.data) {
			neighbours.push(point.data);
		}
	}

	return neighbours;
}
