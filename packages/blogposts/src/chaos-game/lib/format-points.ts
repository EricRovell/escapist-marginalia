import type { Coords } from "chaos-game";

export function formatPoints(points: Coords[]) {
	return points.map(({ x, y }) => `${x},${y}`).join(" ");
}
