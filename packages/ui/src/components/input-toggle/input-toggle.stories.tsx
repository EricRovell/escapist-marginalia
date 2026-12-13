import { useArgs } from "storybook/preview-api";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { InputToggle } from "./input-toggle";

import type { InputToggleProps } from "./input-toggle";

import styles from "../../stories.module.css";

const meta = {
	args: {
		checked: false,
		disabled: false,
		label: "Show particle trails"
	},
	argTypes: {
		checked: { control: "boolean" },
		disabled: { control: "boolean" },
		label: { control: "text" }
	},
	component: InputToggle,
	render: args => {
		const [ , updateArgs ] = useArgs<InputToggleProps>();

		return <div class={styles.field}>
			<InputToggle
				{...args}
				onChange={event => updateArgs({ checked: event.currentTarget.checked })}
			/>
		</div>;
	},
	tags: [ "autodocs" ],
	title: "Shared UI/Input Toggle"
} satisfies Meta<typeof InputToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Checked: Story = { args: { checked: true } };

export const Disabled: Story = { args: { disabled: true } };

export const DisabledChecked: Story = { args: {
	checked: true,
	disabled: true
} };
