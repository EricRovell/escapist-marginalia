import { mergeConfig } from "vite";

import type { StorybookConfig } from "storybook-solidjs-vite";

const config: StorybookConfig = {
	addons: [ "@storybook/addon-docs", "@storybook/addon-a11y" ],
	core: { disableTelemetry: true },
	framework: {
		name: "storybook-solidjs-vite",
		options: { docgen: false }
	},
	stories: [ "../../*/src/**/*.stories.@(ts|tsx)" ],
	viteFinal: config => mergeConfig(config, {
		resolve: {
			dedupe: [ "solid-js", "@solidjs/web" ]
		}
	})
};

export default config;
