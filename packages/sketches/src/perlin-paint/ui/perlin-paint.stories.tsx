import { renderSketch } from "@escapist/storybook";
import { PerlinPaint } from "sketches/perlin-paint";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: PerlinPaint,
	id: "perlin-paint-sketch",
	parameters: {
		docs: {
			description: {
				component: "Inspired by [Perlin Paint by Zed Dash](https://codepen.io/z-/pen/GRJvoJR). Each circle picks up its hue from a slowly evolving 3D simplex noise field. Tap or drag inside the frame to add paint, even while paused. Set circles per second to zero to paint by hand. Increase noise scale for smaller patches of color."
			}
		}
	},
	render: renderSketch(PerlinPaint),
	tags: [ "autodocs" ],
	title: "Simulations/Perlin Paint"
} satisfies Meta<typeof PerlinPaint>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
