import * as Widgets from "blogposts/where-do-aperture-numbers-come-from";

import type { Component } from "solid-js";
import type { Meta, StoryContext, StoryObj } from "storybook-solidjs-vite";

function renderWidget<Props extends Widgets.WidgetProps>(Widget: Component<Props>) {
	return (args: Props, { globals }: Pick<StoryContext, "globals">) => (
		<Widget {...args} lang={globals.lang === "ru" ? "ru" : "en"} />
	);
}

const meta = {
	component: Widgets.Diaphragm,
	tags: [ "autodocs" ],
	title: "blogposts/where-do-aperture-numbers-come-from/widgets"
} satisfies Meta<typeof Widgets.Diaphragm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Diaphragm: Story = { render: renderWidget(Widgets.Diaphragm) };
export const DiaphragmFNumber: Story = {
	name: "Diaphragm by f-number",
	render: renderWidget(Widgets.DiaphragmFNumber)
};
export const FNumbersScale: StoryObj<typeof Widgets.FNumbersScale> = {
	args: {
		fstopFrom: 0,
		fstopTo: 11
	},
	name: "Full f-stops",
	render: renderWidget(Widgets.FNumbersScale)
};
export const FNumbersScaleIntermediate: StoryObj<typeof Widgets.FNumbersScaleIntermediate> = {
	args: {
		fstopFrom: 3,
		fstopTo: 4,
		step: 3
	},
	name: "Intermediate f-stops",
	render: renderWidget(Widgets.FNumbersScaleIntermediate)
};
