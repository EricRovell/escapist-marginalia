import { subsets } from "chaos-game";
import { range } from "utils/math";

export function restrictionSubsets(sides: number) {
	return subsets(Array.from(range(1, sides + 1)), false);
}
