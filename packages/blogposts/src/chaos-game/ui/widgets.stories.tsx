import * as Widgets from "blogposts/chaos-game";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { renderWidget } from "../../shared/render-widget";

const meta = {
	component: Widgets.ChaosGameRules,
	tags: [ "autodocs" ],
	title: "blogposts/chaos-game/widgets"
} satisfies Meta<typeof Widgets.ChaosGameRules>;

export default meta;
type Story = StoryObj<typeof meta>;
type Example = StoryObj<typeof Widgets.ChaosGame>;
type Steps = StoryObj<typeof Widgets.ChaosGameSteps>;

export const ChaosGameRules: Story = {
	name: "Step by step",
	render: renderWidget(Widgets.ChaosGameRules)
};
export const SierpinskiTriangle: Example = {
	args: { options: { points_color_wheel: false } },
	render: renderWidget(Widgets.ChaosGame)
};
export const ColoredTriangle: Example = {
	render: renderWidget(Widgets.ChaosGame)
};
export const UnrestrictedSquare: Example = {
	args: { options: { polygon_sides: 4 } },
	render: renderWidget(Widgets.ChaosGame)
};
export const PolygonDensityMap: Story = {
	render: renderWidget(Widgets.PolygonDensityMap)
};
export const SquareRestrictions: Story = {
	render: renderWidget(Widgets.SquareRestrictions)
};
export const RestrictionSubsets: Story = {
	render: renderWidget(Widgets.RestrictionSubsets)
};
export const RandomRestriction: Story = {
	render: renderWidget(Widgets.RandomRestriction)
};
export const StepFactor: Steps = {
	args: { factor: true },
	render: renderWidget(Widgets.ChaosGameSteps)
};
export const FixedDistance: Steps = {
	args: { factor: false },
	render: renderWidget(Widgets.ChaosGameSteps)
};
