import { randItem } from "utils/random";

import { restrictionSubsets } from "./restriction-subsets";

export function randomRestrictions(sides: number) {
	const choices = restrictionSubsets(sides);
	// Leave at least one vertex available even when the forbidden sets don't overlap.
	const [ last ] = randItem(choices.filter(set => set.length < sides - 1));
	const [ penultimate ] = randItem(choices.filter(set => set.length + last.length < sides));

	return {
		last,
		penultimate
	};
}
