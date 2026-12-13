import { renderSketch } from "@escapist/storybook";
import { ChaosGame } from "sketches/chaos-game";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: ChaosGame,
	id: "chaos-game-sketch",
	render: renderSketch(ChaosGame),
	tags: [ "autodocs" ],
	title: "Simulations/Chaos Game Sketch"
} satisfies Meta<typeof ChaosGame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
