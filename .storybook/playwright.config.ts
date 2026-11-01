import { defineConfig } from "@playwright/test";
import { fileURLToPath } from "node:url";

export default defineConfig({
	fullyParallel: true,
	reporter: "list",
	testDir: "./tests",
	use: {
		baseURL: "http://127.0.0.1:6008",
		browserName: "chromium",
		screenshot: "only-on-failure",
		trace: "retain-on-failure"
	},
	webServer: {
		command: "pnpm storybook:build && pnpm exec vite preview --outDir storybook-static --port 6008 --strictPort --host 127.0.0.1",
		cwd: fileURLToPath(new URL("..", import.meta.url)),
		reuseExistingServer: !process.env.CI,
		timeout: 120_000,
		url: "http://127.0.0.1:6008"
	},
	workers: 2
});
