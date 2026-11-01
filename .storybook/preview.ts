import { themes } from "storybook/theming";

import type { Preview } from "storybook-solidjs-vite";

import "../packages/escapist-marginalia/src/styles/normalize.css";
import "../packages/escapist-marginalia/src/styles/tokens.css";
import "../packages/escapist-marginalia/src/styles/theme-dark-palette.css";
import "./preview.css";

const preview: Preview = {
	parameters: {
		controls: { expanded: true },
		docs: { theme: { ...themes.dark, appPreviewBg: themes.dark.appBg } },
		layout: "padded",
		options: { storySort: { order: [ "Sketch", "Canvas", "Simulations", [ "Boid", "Quadtree", "Chaos Game" ] ] } }
	}
};

export default preview;
