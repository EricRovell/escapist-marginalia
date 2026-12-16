import { execFileSync } from "node:child_process";
import { execPath } from "node:process";
import { expect, test } from "vitest";

// Astro can hand these imports directly to Node during development.
test("loads workspace dependencies with Node's native ESM resolver", () => {
	const load = () => execFileSync(execPath, [ "--input-type=module" ], {
		cwd: import.meta.dirname,
		input: `
			import "quadtree";
			import "chaos-game";
			import "utils/random";
		`
	});

	expect(load).not.toThrow();
});
