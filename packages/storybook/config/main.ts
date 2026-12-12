import { mergeConfig } from "vite";

import type { StorybookConfig } from "storybook-solidjs-vite";

const config: StorybookConfig = {
	addons: [ "@storybook/addon-docs" ],
	core: { disableTelemetry: true },
	framework: {
		name: "storybook-solidjs-vite",
		options: { docgen: false }
	},
	stories: [ "../../*/**/*.stories.@(ts|tsx)" ],
	viteFinal: config => mergeConfig(config, {
		resolve: {
			dedupe: [ "solid-js" ]
		}
	})
};

export default config;
