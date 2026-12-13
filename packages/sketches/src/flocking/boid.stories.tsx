import { createRandom } from "@escapist/storybook";
import { Circle, Point, QuadTree, Rectangle } from "quadtree";
import { Sketch } from "sketch";
import { createMemo, createSignal } from "solid-js";

import type { CreateSketch } from "sketch";
import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Boid } from "./lib";

import styles from "@escapist/storybook/exploration.module.css";

interface BoidProps {
	align: number;
	bound: boolean;
	capacity: number;
	cohesion: number;
	count: number;
	forceLimit: number;
	loop: boolean;
	perception: number;
	scale: number;
	seed: number;
	separate: number;
	showPerception: boolean;
	showTree: boolean;
	speedLimit: number;
	useQuadtree: boolean;
}

function BoidPlayground(props: BoidProps) {
	const [ position, setPosition ] = createSignal({
		x: 0,
		y: 0
	});
	const [ neighbors, setNeighbors ] = createSignal(0);
	const factory = createMemo<CreateSketch>(() => {
		const count = props.count;
		const seed = props.seed;

		return () => {
			const boids: Boid[] = [];
			let accumulator = 0;
			const tick = 1000 / 60;

			return {
				draw: args => {
					const { context, deltaTime, height, width } = args;
					const buildTree = () => {
						const tree = new QuadTree<Point<Boid>>(props.capacity, new Rectangle(0, 0, width, height));

						for (const boid of boids) {
							tree.insert(new Point(boid.position.x, boid.position.y, boid));
						}

						return tree;
					};

					for (const boid of boids) {
						boid.forceLimit = props.forceLimit;
						boid.scale = props.scale;
						boid.speedLimit = props.speedLimit;
					}

					accumulator += deltaTime;

					while (accumulator + 0.00001 >= tick) {
						const tree = props.useQuadtree ? buildTree() : undefined;

						for (const boid of boids) {
							const nearby = tree
								? tree.query(new Circle(boid.position.x, boid.position.y, props.perception)).flatMap(point => point.data ? [ point.data ] : [])
								: boids;
							boid.applyBehaviors(nearby, {
								align: props.align,
								cohesion: props.cohesion,
								perception: props.perception,
								separate: props.separate
							});
						}

						for (const boid of boids) {
							boid.move();
							boid.handleBorders(width, height, props.bound);
						}

						accumulator -= tick;
					}

					context.fillStyle = "#0f172a";
					context.fillRect(0, 0, width, height);

					if (props.useQuadtree && props.showTree) {
						context.save();
						context.globalAlpha = 0.4;
						buildTree().render(context);
						context.restore();
					}

					const first = boids[0];
					const nearby = boids.filter(boid => boid !== first && first.position.distance(boid.position) < props.perception);

					for (const [ index, boid ] of boids.entries()) {
						boid.render(args, props.showPerception && index === 0, props.perception);
					}

					if (props.showPerception) {
						context.fillStyle = "#5eead4";

						for (const boid of [ first, ...nearby ]) {
							context.beginPath();
							context.arc(boid.position.x, boid.position.y, 2, 0, 2 * Math.PI);
							context.fill();
						}
					}

					setNeighbors(nearby.length);
					setPosition({
						x: first.position.x,
						y: first.position.y
					});
				},
				setup: ({ height, width }) => {
					const random = createRandom(seed);
					boids.length = 0;
					accumulator = 0;

					for (let index = 0; index < count; index++) {
						const boid = new Boid({
							scale: props.scale,
							separation: 1500,
							speedLimit: props.speedLimit,
							x: index === 0 ? width / 2 : width * (0.15 + random() * 0.7),
							y: index === 0 ? height / 2 : height * (0.15 + random() * 0.7)
						});
						const heading = index === 0 ? 0 : random() * Math.PI * 2;
						boid.speed.set(Math.cos(heading) * props.speedLimit, Math.sin(heading) * props.speedLimit);
						boids.push(boid);
					}
				}
			};
		};
	});

	return (
		<section class={styles.panel}>
			<p class={styles.hint}>
				Explore the existing Boid class. Pause and step to inspect steering. Reset restores the same seeded starting positions. Mint dots mark the first boid and its perceived neighbors.
			</p>
			<div>
				<Sketch
					aria-label="Boid simulation"
					autoclear
					createSketch={factory()}
					loop={props.loop}
				/>
			</div>
			<p class={styles.stats}>
				<span>
					Boids: <output aria-label="Boid count">{props.count}</output>
				</span>
				<span>
					First boid x: <output aria-label="First boid x">
						{position().x.toFixed(2)}
					</output>
				</span>
				<span>
					First boid y: <output aria-label="First boid y">
						{position().y.toFixed(2)}
					</output>
				</span>
				<span>
					Neighbors: <output aria-label="Perceived neighbors">{neighbors()}</output>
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
