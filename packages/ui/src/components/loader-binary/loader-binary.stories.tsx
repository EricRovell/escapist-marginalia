import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { LoaderBinary } from "./loader-binary";

import styles from "../../stories.module.css";

const meta = {
	component: LoaderBinary,
	parameters: { docs: { description: { component: "Animated binary digits using the shared loader palette. Wrap the decorative animation in a status region with a text label when reporting loading progress." } } },
	render: () => (
		<div
			aria-label="Loading sketch"
			class={styles.loader}
			role="status"
		>
			<div aria-hidden="true"><LoaderBinary /></div>
			<p>Loading sketch…</p>
		</div>
	),
	tags: [ "autodocs" ],
	title: "Shared UI/Loader Binary"
} satisfies Meta<typeof LoaderBinary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {};
