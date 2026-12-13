import { renderSketch } from "@escapist/storybook";
import { Parallax } from "sketches/parallax";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: Parallax,
	id: "parallax-sketch",
	parameters: {
		docs: {
			description: {
				component: "Each translucent square holds its own bouncing dots. Drag to orbit the stack, right-drag to pan and scroll or pinch to zoom. With the canvas focused, use the arrow keys to orbit, +/− to zoom and Home to reset the view. Pause to inspect a frame from different angles."
			}
		}
	},
	render: renderSketch(Parallax),
	tags: [ "autodocs" ],
	title: "Simulations/Parallax"
} satisfies Meta<typeof Parallax>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
