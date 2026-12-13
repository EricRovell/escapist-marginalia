/** Repeatable fixtures for comparing controls and resetting exploratory stories. */
export function createRandom(seed: number) {
	let state = seed >>> 0;

	return () => {
		state = (Math.imul(state, 1664525) + 1013904223) >>> 0;

		return state / 0x1_0000_0000;
	};
}
