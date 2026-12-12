import { GeometricHive } from "sketches/geometric-hive";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import styles from "@escapist/storybook/sketch.module.css";

const meta = {
	argTypes: {
		lang: { control: "select", options: [ "en", "ru" ] }
	},
	component: GeometricHive,
	id: "geometric-hive-sketch",
	render: args => <div class={styles.layout}><GeometricHive {...args} /></div>,
	tags: [ "autodocs" ],
	title: "Simulations/Geometric Hive"
} satisfies Meta<typeof GeometricHive>;

export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const Russian: Story = { args: { lang: "ru" } };
