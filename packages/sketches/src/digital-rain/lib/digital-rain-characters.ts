import { randomNumberFromRanges } from "utils/random";

import { CHARACTER_SETS } from "../consts";

import type { CharType } from "../types";

export function createCharacterPicker(chars: CharType[]) {
	const ranges = CHARACTER_SETS.filter(set => chars.includes(set.type)).map(set => set.range);

	return () => {
		const code = randomNumberFromRanges(...ranges);

		return code === undefined ? "" : String.fromCharCode(code);
	};
}
