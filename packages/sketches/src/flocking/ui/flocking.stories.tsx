import { renderSketch } from "@escapist/storybook";
import { Flocking } from "sketches/flocking";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: Flocking,
	id: "flocking-sketch",
	render: renderSketch(Flocking),
	tags: [ "autodocs" ],
	title: "Simulations/Flocking"
} satisfies Meta<typeof Flocking>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
