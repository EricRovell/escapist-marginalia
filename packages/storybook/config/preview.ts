import { themes } from "storybook/theming";

import type { Preview } from "storybook-solidjs-vite";

import "../../escapist-marginalia/src/styles/normalize.css";
import "../../escapist-marginalia/src/styles/tokens.css";
import "../../escapist-marginalia/src/styles/theme-dark-palette.css";
import "./preview.css";

const preview: Preview = {
	globalTypes: {
		lang: {
			description: "Language for localized components",
			toolbar: {
				dynamicTitle: true,
				icon: "globe",
				items: [
					{
						title: "English",
						value: "en"
					},
					{
						title: "Русский",
						value: "ru"
					}
				],
				title: "Language"
			}
		}
	},
	initialGlobals: { lang: "en" },
	parameters: {
		controls: { expanded: true },
		docs: { theme: {
			...themes.dark,
			appPreviewBg: themes.dark.appBg
		} },
		layout: "padded",
		options: { storySort: { order: [ "Shared UI", [ "Button", "Link", "Input", "Input Range", "Input Toggle", "Input Color", "Dialog", "Icons", "Loader Binary" ], "Sketch", "Canvas", "Simulations", [ "Boid", "Quadtree", "Chaos Game" ] ] } }
	}
};

export default preview;
