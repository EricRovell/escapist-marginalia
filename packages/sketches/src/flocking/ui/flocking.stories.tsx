import { Flocking } from "sketches/flocking";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import styles from "@escapist/storybook/sketch.module.css";

const meta = {
	argTypes: {
		lang: { control: "select", options: [ "en", "ru" ] }
	},
	component: Flocking,
	id: "flocking-sketch",
	render: args => <div class={styles.layout}><Flocking {...args} /></div>,
	tags: [ "autodocs" ],
	title: "Simulations/Flocking"
} satisfies Meta<typeof Flocking>;

export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const Russian: Story = { args: { lang: "ru" } };
