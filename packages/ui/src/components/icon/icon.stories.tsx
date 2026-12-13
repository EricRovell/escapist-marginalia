import { For } from "solid-js";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import * as icons from "./index";

import styles from "../../stories.module.css";

interface IconDemoProps {
	color: string;
	size: number;
}

function IconPreview(props: IconDemoProps) {
	return <icons.IconGear
		style={{
			"--icon-color": props.color,
			"--icon-size": `${props.size}px`
		}}
		title="Settings"
	/>;
}

const meta = {
	args: {
		color: "#D5D5D5",
		size: 32
	},
	argTypes: {
		color: { control: "color" },
		size: { control: {
			max: 96,
			min: 16,
			step: 4,
			type: "range"
		} }
	},
	component: IconPreview,
	parameters: { docs: { description: { component: "Icons exported by ui/icons. Set --icon-size and --icon-color to customize them; by default they use 1em and currentColor." } } },
	tags: [ "autodocs" ],
	title: "Shared UI/Icons"
} satisfies Meta<typeof IconPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Gallery: Story = {
	render: args => (
		<div
			class={styles.icons}
			style={{
				"--icon-color": args.color,
				"--icon-size": `${args.size}px`
			}}
		>
			<For each={Object.entries(icons)}>{([ name, Component ]) => (
				<figure class={styles.icon}>
					<Component
						title={name}
						viewBox={name === "IconLogoEscapist" ? "0 0 24 24" : undefined}
					/>
					<figcaption class={styles.caption}>{name}</figcaption>
				</figure>
			)}</For>
		</div>
	)
};
