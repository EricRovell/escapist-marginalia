import { useArgs } from "storybook/preview-api";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { InputRange } from "./input-range";

import type { InputRangeProps } from "./input-range";

import styles from "../../stories.module.css";

const meta = {
	args: {
		disabled: false,
		label: "Speed",
		max: 1,
		min: 0,
		output: true,
		step: 0.01,
		value: 0.5
	},
	argTypes: {
		disabled: { control: "boolean" },
		label: { control: "text" },
		max: { control: "number" },
		min: { control: "number" },
		output: { control: "boolean" },
		step: { control: "number" },
		value: { control: "number" }
	},
	component: InputRange,
	parameters: { docs: { description: { component: "A labeled range input with an optional value output. The story updates value on input so the slider, output, and Controls stay in sync." } } },
	render: args => {
		const [ , updateArgs ] = useArgs<InputRangeProps>();

		return <div class={styles.field}>
			<InputRange
				{...args}
				onInput={event => updateArgs({ value: event.currentTarget.valueAsNumber })}
			/>
		</div>;
	},
	tags: [ "autodocs" ],
	title: "Shared UI/Input Range"
} satisfies Meta<typeof InputRange>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const IntegerSteps: Story = { args: {
	label: "Particle count",
	max: 500,
	min: 0,
	step: 10,
	value: 100
} };

export const WithoutOutput: Story = { args: { output: false } };

export const Disabled: Story = { args: { disabled: true } };
