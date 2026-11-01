import { createSignal } from "solid-js";
import { expect, waitFor } from "storybook/test";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Canvas } from "./canvas";

import type { Renderer } from "./canvas.types";

interface CanvasDemoProps {
	freezeDimensions: boolean;
	pixelRatio: number;
}

const drawGrid: Renderer = ({ context, height, width }) => {
	context.strokeStyle = "#7864d9";
	context.lineWidth = 1;
	for (let x = 20; x < width; x += 40) {
		for (let y = 20; y < height; y += 40) {
			context.strokeRect(x - 8, y - 8, 16, 16);
		}
	}
	context.fillStyle = "#7864d9";
	context.font = "16px system-ui";
	context.fillText(`${Math.round(width)} x ${Math.round(height)} logical pixels`, 20, height - 20);
};

function ResponsiveCanvas(props: CanvasDemoProps) {
	const [ width, setWidth ] = createSignal(640);
	return (
		<section style={{ display: "grid", gap: "16px" }}>
			<label>
				Container width: {width()} px
				<input aria-label="Container width" max="900" min="280" onInput={event => setWidth(event.currentTarget.valueAsNumber)} type="range" value={width()} />
			</label>
			<div style={{ height: "360px", "max-width": "100%", overflow: "hidden", resize: "both", width: `${width()}px` }}>
				<Canvas aria-label="Responsive grid" draw={drawGrid} pixelRatio={props.pixelRatio} resizeToContainer={!props.freezeDimensions} />
			</div>
			<p>Drag the slider or the lower-right corner. {props.freezeDimensions ? "The existing bitmap scales without changing its drawing dimensions." : "The grid redraws after resizing."} Pixel ratio changes resolution while drawing coordinates stay in CSS pixels.</p>
		</section>
	);
}

const meta = {
	args: { freezeDimensions: false, pixelRatio: 1 },
	argTypes: { freezeDimensions: { control: "boolean" }, pixelRatio: { control: { max: 3, min: 1, step: 0.5, type: "range" } } },
	component: ResponsiveCanvas,
	parameters: { docs: { description: { component: "Canvas works without a provider. A draw-only renderer paints once by default; setup-only renderers are also supported. The containing element determines the responsive size." } } },
	tags: [ "autodocs" ],
	title: "Canvas/Rendering"
} satisfies Meta<typeof ResponsiveCanvas>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Responsive: Story = {};

export const HighDpi: Story = {
	args: { pixelRatio: 2 },
	play: async ({ canvasElement }) => {
		const canvas = canvasElement.querySelector("canvas");
		await waitFor(async () => {
			await expect(canvas).not.toBeNull();
			await expect(canvas?.width).toBe(Math.round((canvas?.getBoundingClientRect().width ?? 0) * 2));
			await expect(canvas?.height).toBe(720);
		});
	}
};

export const SetupOnly: Story = {
	render: args => (
		<Canvas
			aria-label="Static grid"
			height={300}
			pixelRatio={args.pixelRatio}
			setup={drawGrid}
			width={480}
		/>
	)
};

export const FrozenDimensions: Story = {
	args: { freezeDimensions: true }
};
