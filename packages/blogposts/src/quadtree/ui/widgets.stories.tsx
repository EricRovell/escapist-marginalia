import * as Widgets from "blogposts/quadtree";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { renderWidget } from "../../shared/render-widget";

const meta = {
	component: Widgets.QuadTreeQuery,
	tags: [ "autodocs" ],
	title: "blogposts/quadtree/widgets"
} satisfies Meta<typeof Widgets.QuadTreeQuery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const QuadTreeStructure: Story = {
	name: "Quadtree structure",
	render: renderWidget(Widgets.QuadTreeStructure)
};
export const ComparingObjects: StoryObj<typeof Widgets.ComparingObjects> = {
	args: { closest: false },
	render: renderWidget(Widgets.ComparingObjects)
};
export const QuadTreeDepth: StoryObj<typeof Widgets.QuadTreeDepth> = {
	args: { depth: 1 },
	argTypes: { depth: { control: {
		max: 5,
		min: 1,
		step: 1,
		type: "range"
	} } },
	name: "Quadtree depth",
	render: renderWidget(Widgets.QuadTreeDepth)
};
export const QuadTreeViz: Story = {
	name: "Point insertion",
	render: renderWidget(Widgets.QuadTreeViz)
};
export const QuadTreeQuery: Story = {
	name: "Range query",
	render: renderWidget(Widgets.QuadTreeQuery)
};
