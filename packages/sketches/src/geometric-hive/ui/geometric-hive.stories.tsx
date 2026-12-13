import { renderSketch } from "@escapist/storybook";
import { GeometricHive } from "sketches/geometric-hive";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: GeometricHive,
	id: "geometric-hive-sketch",
	render: renderSketch(GeometricHive),
	tags: [ "autodocs" ],
	title: "Simulations/Geometric Hive"
} satisfies Meta<typeof GeometricHive>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
