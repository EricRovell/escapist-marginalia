import { afterEach, describe, expect, it, vi } from "vitest";

import { CHARACTER_SETS } from "../consts";
import { createCharacterPicker } from "./digital-rain-characters";

describe("Digital Rain characters", () => {
	afterEach(() => vi.restoreAllMocks());

	it.each(CHARACTER_SETS)("includes both ends of the $type range", ({ range, type }) => {
		const pick = createCharacterPicker([ type ]);
		const random = vi.spyOn(Math, "random");

		random.mockReturnValue(0);
		expect(pick()).toBe(String.fromCharCode(range[0]));
		random.mockReturnValue(1 - Number.EPSILON);
		expect(pick()).toBe(String.fromCharCode(range[1]));
	});

	it("chooses only from the enabled sets at a range boundary", () => {
		const pick = createCharacterPicker([ "digits", "uppercase_letters" ]);
		vi.spyOn(Math, "random").mockReturnValueOnce(9.5 / 36).mockReturnValueOnce(10.5 / 36);

		expect(pick()).toBe("9");
		expect(pick()).toBe("A");
	});
});
