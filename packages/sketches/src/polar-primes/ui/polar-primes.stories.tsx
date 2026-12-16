import { renderSketch } from "@escapist/storybook";
import { PolarPrimes } from "sketches/polar-primes";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

const meta = {
	component: PolarPrimes,
	id: "polar-primes-sketch",
	parameters: {
		docs: {
			description: {
				component: "Each prime sets both the radius and the angle in radians. Move the slider from 5,000 to 50,000 primes to see spokes emerge. Press Play to draw the points in order. Drag to pan, scroll or pinch to zoom, and press Home to reset the view."
			}
		}
	},
	render: renderSketch(PolarPrimes),
	tags: [ "autodocs" ],
	title: "Simulations/Polar Primes"
} satisfies Meta<typeof PolarPrimes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
