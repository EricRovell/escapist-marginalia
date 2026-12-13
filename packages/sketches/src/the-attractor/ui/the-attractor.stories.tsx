import { renderSketch } from "@escapist/storybook";
import { TheAttractor } from "sketches/the-attractor";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: TheAttractor,
	id: "the-attractor-sketch",
	render: renderSketch(TheAttractor),
	tags: [ "autodocs" ],
	title: "Simulations/The Attractor"
} satisfies Meta<typeof TheAttractor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
