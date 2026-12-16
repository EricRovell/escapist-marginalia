import * as Widgets from "blogposts/crop-factor";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { renderWidget } from "../../shared/render-widget";

const meta = {
	component: Widgets.FOVComparison,
	tags: [ "autodocs" ],
	title: "blogposts/crop-factor/widgets"
} satisfies Meta<typeof Widgets.FOVComparison>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FOVComparison: Story = {
	name: "Field of view comparison",
	render: renderWidget(Widgets.FOVComparison)
};
export const SensorProjection: Story = { render: renderWidget(Widgets.SensorProjection) };
export const EquivalentFocalLength: Story = { render: renderWidget(Widgets.EquivalentFocalLength) };
export const CropFactorComparison: StoryObj<typeof Widgets.CropFactorComparison> = {
	render: renderWidget(Widgets.CropFactorComparison)
};
