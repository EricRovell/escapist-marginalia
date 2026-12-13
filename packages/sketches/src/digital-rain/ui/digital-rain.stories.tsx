import { renderSketch } from "@escapist/storybook";
import { DigitalRain } from "sketches/digital-rain";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: DigitalRain,
	id: "digital-rain-sketch",
	render: renderSketch(DigitalRain),
	tags: [ "autodocs" ],
	title: "Simulations/Digital Rain"
} satisfies Meta<typeof DigitalRain>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
