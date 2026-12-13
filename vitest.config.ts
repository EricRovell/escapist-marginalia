import solid from "@solidjs/vite-plugin";
import { defineConfig } from "vitest/config";

export default defineConfig({
	plugins: [ solid({ refresh: false }) ],
	test: {
		coverage: {
			exclude: [
				"**/*.d.ts",
				"**/*.{test,spec,stories}.{js,ts,tsx}",
				"**/{test,tests,stories,__mocks__}/**",
				"tooling/eslint/config/**"
			],
			include: [
				"packages/*/src/**/*.{ts,tsx}",
				"tooling/**/*.js"
			],
			provider: "v8",
			reporter: [ "json", "html" ]
		},
		include: [
			"packages/*/{src,test}/**/*.test.{ts,tsx}",
			"tooling/**/*.test.js"
		]
	}
});
