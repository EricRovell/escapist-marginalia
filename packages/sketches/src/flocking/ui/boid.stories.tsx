import { createRandom } from "@escapist/storybook";
import { createSketchPlayer, Sketch } from "sketch";
import { createEffect, createSignal } from "solid-js";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { type BoidParams, createBoidPlayground } from "../renderer";

import styles from "@escapist/storybook/exploration.module.css";

interface BoidProps extends BoidParams {
	loop: boolean;
}

function BoidPlayground(props: BoidProps) {
	const [ stats, setStats ] = createSignal({
		neighbors: 0,
		x: 0,
		y: 0
	});
	const settings = () => ({
		align: props.align,
		bound: props.bound,
		capacity: props.capacity,
		cohesion: props.cohesion,
		count: props.count,
		forceLimit: props.forceLimit,
		perception: props.perception,
		scale: props.scale,
		seed: props.seed,
		separate: props.separate,
		showPerception: props.showPerception,
		showTree: props.showTree,
		speedLimit: props.speedLimit,
		useQuadtree: props.useQuadtree
	});
	const player = createSketchPlayer({
		create: model => createBoidPlayground(model, {
			createRandom,
			report: setStats
		}),
		defaults: settings()
	});

	createEffect(settings, player.configure, { defer: true });

	return (
		<section class={styles.panel}>
			<p class={styles.hint}>
				Explore the existing Boid class. Pause and step to inspect steering. Reset restores the same seeded starting positions. Mint dots mark the first boid and its perceived neighbors.
			</p>
			<div>
				<Sketch
					aria-label="Boid simulation"
					autoclear
					loop={props.loop}
					player={player}
				/>
			</div>
			<p class={styles.stats}>
				<span>
					Boids: <output aria-label="Boid count">{props.count}</output>
				</span>
				<span>
					First boid x: <output aria-label="First boid x">
						{stats().x.toFixed(2)}
					</output>
				</span>
				<span>
					First boid y: <output aria-label="First boid y">
						{stats().y.toFixed(2)}
					</output>
				</span>
				<span>
					Neighbors: <output aria-label="Perceived neighbors">
						{stats().neighbors}
					</output>
				</span>
			</p>
		</section>
	);
}

const meta = {
	args: {
		align: 1,
		bound: true,
		capacity: 4,
		cohesion: 1,
		count: 1,
		forceLimit: 0.05,
		loop: true,
		perception: 100,
		scale: 5,
		seed: 42,
		separate: 1,
		showPerception: false,
		showTree: false,
		speedLimit: 1.5,
		useQuadtree: true
	},
	argTypes: {
		align: { control: {
			max: 3,
			min: 0,
			step: 0.1,
			type: "range"
		} },
		bound: {
			control: "boolean",
			description: "Bounce at the edges; disable to wrap around."
		},
		capacity: { control: {
			max: 16,
			min: 1,
			step: 1,
			type: "range"
		} },
		cohesion: { control: {
			max: 3,
			min: 0,
			step: 0.1,
			type: "range"
		} },
		count: {
			control: {
				max: 180,
				min: 1,
				step: 1,
				type: "range"
			},
			description: "Changing the population recreates the simulation."
		},
		forceLimit: { control: {
			max: 0.25,
			min: 0.01,
			step: 0.01,
			type: "range"
		} },
		loop: { control: "boolean" },
		perception: { control: {
			max: 250,
			min: 20,
			step: 5,
			type: "range"
		} },
		scale: { control: {
			max: 10,
			min: 2,
			step: 0.5,
			type: "range"
		} },
		seed: { control: {
			max: 10000,
			min: 1,
			step: 1,
			type: "number"
		} },
		separate: { control: {
			max: 3,
			min: 0,
			step: 0.1,
			type: "range"
		} },
		showPerception: { control: "boolean" },
		showTree: { control: "boolean" },
		speedLimit: { control: {
			max: 5,
			min: 0.5,
			step: 0.5,
			type: "range"
		} },
		useQuadtree: {
			control: "boolean",
			description: "Use quadtree queries to find neighbors instead of scanning every boid."
		}
	},
	component: BoidPlayground,
	id: "boid-behavior",
	parameters: { docs: { description: { component: "Boid movement, perception, alignment, cohesion, and separation using the flocking sketch's Boid class. A fixed 60 Hz update uses Sketch timing, so stepping advances the same simulation tick as playback." } } },
	tags: [ "autodocs" ],
	title: "Simulations/Boid"
} satisfies Meta<typeof BoidPlayground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleBoid: Story = {};
export const PausedForStepping: Story = { args: { loop: false } };
export const Perception: Story = { args: {
	count: 20,
	perception: 180,
	showPerception: true
} };
export const Alignment: Story = { args: {
	align: 2,
	cohesion: 0,
	count: 40,
	separate: 0,
	showPerception: true
} };
export const Cohesion: Story = { args: {
	align: 0,
	cohesion: 2,
	count: 40,
	separate: 0,
	showPerception: true
} };
export const Separation: Story = { args: {
	align: 0,
	cohesion: 0,
	count: 40,
	separate: 2,
	showPerception: true
} };
export const Flocking: Story = { args: {
	count: 120,
	perception: 75,
	scale: 3.5,
	showTree: true
} };
