import { DigitalRain } from "sketches/digital-rain";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import styles from "@escapist/storybook/sketch.module.css";

const meta = {
	argTypes: {
		lang: { control: "select", options: [ "en", "ru" ] }
	},
	component: DigitalRain,
	id: "digital-rain-sketch",
	render: args => <div class={styles.layout}><DigitalRain {...args} /></div>,
	tags: [ "autodocs" ],
	title: "Simulations/Digital Rain"
} satisfies Meta<typeof DigitalRain>;

export default meta;
type Story = StoryObj<typeof meta>;

export const English: Story = {};
export const Russian: Story = { args: { lang: "ru" } };
