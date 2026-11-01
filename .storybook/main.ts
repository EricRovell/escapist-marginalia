import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";

import type { StorybookConfig } from "storybook-solidjs-vite";

const config: StorybookConfig = {
	addons: [ "@storybook/addon-docs" ],
	core: { disableTelemetry: true },
	framework: {
		name: "storybook-solidjs-vite",
		options: { docgen: false }
	},
	stories: [ "../packages/**/*.stories.@(ts|tsx)", "./stories/**/*.stories.@(ts|tsx)" ],
	viteFinal: config => mergeConfig(config, {
		resolve: {
			alias: [
				{ find: /^chaos-game$/, replacement: fileURLToPath(new URL("../packages/chaos-game/src/index.ts", import.meta.url)) },
				{ find: /^quadtree$/, replacement: fileURLToPath(new URL("../packages/quadtree/src/index.ts", import.meta.url)) },
				{ find: /^sketch$/, replacement: fileURLToPath(new URL("../packages/sketch/src/index.ts", import.meta.url)) },
				{ find: /^ui$/, replacement: fileURLToPath(new URL("../packages/ui/src/components/index.ts", import.meta.url)) },
				{ find: /^ui\/icons$/, replacement: fileURLToPath(new URL("../packages/ui/src/components/icon/index.tsx", import.meta.url)) },
				{ find: "utils", replacement: fileURLToPath(new URL("../packages/utils/src", import.meta.url)) }
			],
			dedupe: [ "solid-js" ]
		}
	})
};

export default config;
