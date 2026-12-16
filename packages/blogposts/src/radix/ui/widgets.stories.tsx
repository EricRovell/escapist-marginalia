import * as Widgets from "blogposts/radix";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { renderWidget } from "../../shared/render-widget";

const meta = {
	component: Widgets.RomanNumerals,
	tags: [ "autodocs" ],
	title: "blogposts/radix/widgets"
} satisfies Meta<typeof Widgets.RomanNumerals>;

export default meta;
type Story = StoryObj<typeof meta>;
type NumeralsStory = StoryObj<typeof Widgets.Numerals>;

export const EgyptianNumerals: NumeralsStory = {
	args: { system: "egyptian" },
	render: renderWidget(Widgets.Numerals)
};
export const CuneiformNumerals: NumeralsStory = {
	args: { system: "cuneiform" },
	render: renderWidget(Widgets.Numerals)
};
export const CuneiformZero: NumeralsStory = {
	args: { system: "cuneiform-zero" },
	render: renderWidget(Widgets.Numerals)
};
export const RomanNumerals: Story = { render: renderWidget(Widgets.RomanNumerals) };
export const DisassemblingNumber: Story = { render: renderWidget(Widgets.DisassemblingNumber) };
export const DecimalConversionStages: Story = { render: renderWidget(Widgets.DecimalConversionStages) };
export const NumberIntoDecimal: Story = { render: renderWidget(Widgets.NumberIntoDecimal) };
export const Exercise: Story = { render: renderWidget(Widgets.Exercise) };
