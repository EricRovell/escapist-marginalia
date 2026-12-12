import { ChaosGame } from "sketches/chaos-game";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import styles from "@escapist/storybook/sketch.module.css";

const meta = {
	argTypes: {
		lang: { control: "select", options: [ "en", "ru" ] }
	},
	component: ChaosGame,
	id: "chaos-game-sketch",
	render: args => <div class={styles.layout}><ChaosGame {...args} /></div>,
	tags: [ "autodocs" ],
	title: "Simulations/Chaos Game Sketch"
} satisfies Meta<typeof ChaosGame>;

export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const Russian: Story = { args: { lang: "ru" } };
