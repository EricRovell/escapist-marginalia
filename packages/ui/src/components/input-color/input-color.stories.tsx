import { useArgs } from "storybook/preview-api";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { InputColor } from "./input-color";

import type { InputColorProps } from "./input-color";

import styles from "../../stories.module.css";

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
	parameters: { docs: { description: { component: "Open the swatch to edit hue, saturation, lightness, and opacity in a native popover. Select commits the color; Cancel discards edits. Uses the browser Popover and CSS anchor positioning APIs." } } },
	render: (args, { globals }) => {
		const [ , updateArgs ] = useArgs<InputColorProps>();

		return (
			<div class={`${styles.field} ${styles.stack}`}>
				<InputColor
					{...args}
					lang={globals.lang === "ru" ? "ru" : "en"}
					onChange={color => updateArgs({ value: color.valueAsString })}
				/>
				<output aria-label="Selected color" class={styles.caption}>
					{typeof args.value === "string" ? args.value : JSON.stringify(args.value)}
				</output>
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
