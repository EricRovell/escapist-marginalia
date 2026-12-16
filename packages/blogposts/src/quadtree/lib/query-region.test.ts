import { Circle, Point, Rectangle } from "quadtree";
import { expect, test } from "vitest";

import { queryRegion } from "./query-region";

test("centers both regions on the pointer and keeps their edges inside the grid", () => {
	const center = new Point(500, 500);
	const corner = new Point(0, 1000);
	const rectangle = {
		height: 200,
		width: 300
	};

	expect(queryRegion(center, { radius: 150 })).toStrictEqual(new Circle(500, 500, 150));
	expect(queryRegion(center, rectangle)).toStrictEqual(new Rectangle(350, 400, 300, 200));
	expect(queryRegion(corner, { radius: 150 })).toStrictEqual(new Circle(150, 850, 150));
	expect(queryRegion(corner, rectangle)).toStrictEqual(new Rectangle(0, 800, 300, 200));
});
