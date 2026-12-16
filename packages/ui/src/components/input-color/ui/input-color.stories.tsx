import { useArgs } from "storybook/preview-api";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { InputColor } from "./input-color/input-color";

import type { InputColorProps } from "../types";

import styles from "../../../stories.module.css";

const meta = {
	args: {
		disabled: false,
		label: "Particle color",
		opaque: false,
		value: "hsl(237deg 50% 60% / 100%)"
	},
	argTypes: {
		disabled: { control: "boolean" },
		label: { control: "text" },
		opaque: { control: "boolean" },
		value: {
			control: "text",
			description: "HSL string, for example hsl(237deg 50% 60% / 100%). The component also accepts an HSL model object."
		}
	},
	component: InputColor,
	parameters: { docs: { description: { component: "Open the swatch and drag in the color area or use the arrow keys. Hold Shift for larger steps. Adjust hue and opacity with the strips below. The preview compares the original color on the left with your edits on the right. Choose Select or press Enter to apply. Choose Cancel or press Escape to discard edits." } } },
	render: (args, { globals }) => {
		const [ , updateArgs ] = useArgs<InputColorProps>();

		return (
			<div class={styles.field}>
				<InputColor
					{...args}
					lang={globals.lang === "ru" ? "ru" : "en"}
					onChange={color => updateArgs({ value: color.valueAsString })}
				/>
			</div>
		);
	},
	tags: [ "autodocs" ],
	title: "Shared UI/Input Color"
} satisfies Meta<typeof InputColor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Opaque: Story = { args: { opaque: true } };

export const Translucent: Story = { args: { value: "hsl(190deg 90% 50% / 40%)" } };

export const Transparent: Story = { args: { value: "hsl(237deg 50% 60% / 0%)" } };

export const Disabled: Story = { args: { disabled: true } };

export const ModelValue: Story = {
	args: { value: {
		h: 122,
		l: 43,
		o: 100,
		s: 42
	} },
	argTypes: { value: { control: "object" } }
};
