import { TheAttractor } from "sketches/the-attractor";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import styles from "@escapist/storybook/sketch.module.css";

const meta = {
	argTypes: {
		lang: { control: "select", options: [ "en", "ru" ] }
	},
	component: TheAttractor,
	id: "the-attractor-sketch",
	render: args => <div class={styles.layout}><TheAttractor {...args} /></div>,
	tags: [ "autodocs" ],
	title: "Simulations/The Attractor"
} satisfies Meta<typeof TheAttractor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const Russian: Story = { args: { lang: "ru" } };
