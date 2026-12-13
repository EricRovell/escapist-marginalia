import { useArgs } from "storybook/preview-api";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Input } from "./input";

import type { InputProps } from "./input";

import styles from "../../stories.module.css";

const meta = {
	args: {
		disabled: false,
		error: false,
		label: "Sketch name",
		placeholder: "Untitled sketch",
		readonly: false,
		type: "text",
		value: ""
	},
	argTypes: {
		disabled: { control: "boolean" },
		error: { control: "boolean" },
		label: { control: "text" },
		placeholder: { control: "text" },
		readonly: { control: "boolean" },
		type: {
			control: "select",
			options: [ "text", "email", "password", "number", "search", "url" ]
		},
		value: { control: "text" }
	},
	component: Input,
	render: args => {
		const [ , updateArgs ] = useArgs<InputProps>();

		return <div class={styles.field}>
			<Input
				{...args}
				onInput={event => updateArgs({ value: event.currentTarget.value })}
			/>
		</div>;
	},
	tags: [ "autodocs" ],
	title: "Shared UI/Input"
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Filled: Story = { args: { value: "Flocking study" } };

export const Error: Story = { args: {
	"aria-invalid": "true",
	error: true,
	label: "Email address",
	type: "email",
	value: "invalid-email"
} };

export const Disabled: Story = { args: {
	disabled: true,
	value: "Unavailable sketch"
} };

export const ReadOnly: Story = { args: {
	readonly: true,
	value: "Saved sketch"
} };

export const Number: Story = { args: {
	label: "Particle count",
	max: 1000,
	min: 1,
	step: 1,
	type: "number",
	value: 100
} };
