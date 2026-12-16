import { createRandom } from "@escapist/storybook";
import { Canvas } from "sketch";
import { createMemo, createSignal } from "solid-js";
import { Button } from "ui";

import type { RenderArguments, Renderer } from "sketch";
import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Circle, Point, QuadTree, Rectangle } from "./index";

import styles from "@escapist/storybook/exploration.module.css";

interface QueryProps {
	capacity: number;
	count: number;
	depthLimit: number;
	distribution: "clustered" | "uniform";
	querySize: number;
	seed: number;
	shape: "circle" | "rectangle";
	showTree: boolean;
}

interface Coordinate {
	x: number;
	y: number;
}

function countNodes(tree: QuadTree): number {
	return 1 + tree.quadrants.reduce((total, quadrant) => total + countNodes(quadrant), 0);
}

function QueryPlayground(props: QueryProps) {
	const [ size, setSize ] = createSignal({
		height: 400,
		width: 800
	});
	const [ center, setCenter ] = createSignal({
		x: 0.5,
		y: 0.5
	});
	const [ added, setAdded ] = createSignal<Coordinate[]>([]);
	const [ cleared, setCleared ] = createSignal(false);

	const points = createMemo(() => {
		const random = createRandom(props.seed);
		const points: Coordinate[] = [];

		if (!cleared()) {
			for (let index = 0; index < props.count; index++) {
				if (props.distribution === "clustered") {
					const origin = index % 2 === 0 ? {
						x: 0.25,
						y: 0.3
					} : {
						x: 0.7,
						y: 0.65
					};
					points.push({
						x: origin.x + (random() + random() + random() - 1.5) * 0.08,
						y: origin.y + (random() + random() + random() - 1.5) * 0.08
					});
				} else {
					points.push({
						x: 0.02 + random() * 0.96,
						y: 0.02 + random() * 0.96
					});
				}
			}
		}

		return [ ...points, ...added() ];
	});
	const index = createMemo(() => {
		const { height, width } = size();
		const tree = new QuadTree(props.capacity, new Rectangle(0, 0, width, height), props.depthLimit);
		const accepted: Point[] = [];
		const rejected: Point[] = [];

		for (const point of points()) {
			const item = new Point(point.x * width, point.y * height);
			(tree.insert(item) ? accepted : rejected).push(item);
		}

		return {
			accepted,
			nodes: countNodes(tree),
			rejected,
			tree
		};
	});
	const range = createMemo(() => {
		const x = center().x * size().width;
		const y = center().y * size().height;

		return props.shape === "circle"
			? new Circle(x, y, props.querySize)
			: new Rectangle(x - props.querySize, y - props.querySize, props.querySize * 2, props.querySize * 2);
	});
	const matches = createMemo(() => index().tree.query(range()));
	const scanMatches = createMemo(() => index().accepted.filter(point => range().contains(point)).length);
	const draw = createMemo(() => createRenderer(index(), range(), new Set(matches()), props.showTree));

	function pointerPosition(event: MouseEvent | PointerEvent): Coordinate {
		const canvas = event.currentTarget as HTMLCanvasElement;
		const bounds = canvas.getBoundingClientRect();

		return {
			x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
			y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height))
		};
	}
	const addPoint = (point: Coordinate) => setAdded(points => [ ...points, point ]);

	return (
		<section class={styles.panel}>
			<p class={styles.hint}>
				Move the pointer to query; click to insert a point. Purple points are stored, mint points match the gold query region, and pink crosses were rejected. Use the sliders and buttons for keyboard input.
			</p>
			<div class={styles.toolbar}>
				<label class={styles.field}>
					Query x: {Math.round(center().x * 100)}%
					<input
						aria-label="Query x"
						max="100"
						min="0"
						onInput={event => setCenter(value => ({
							...value,
							x: event.currentTarget.valueAsNumber / 100
						}))}
						type="range"
						value={center().x * 100}
					/>
				</label>
				<label class={styles.field}>
					Query y: {Math.round(center().y * 100)}%
					<input
						aria-label="Query y"
						max="100"
						min="0"
						onInput={event => setCenter(value => ({
							...value,
							y: event.currentTarget.valueAsNumber / 100
						}))}
						type="range"
						value={center().y * 100}
					/>
				</label>
				<Button appearance="outline" onClick={() => addPoint(center())}>
					Add point at query
				</Button>
				<Button
					appearance="outline"
					onClick={() => { setCleared(true); setAdded([]); }}
				>
					Clear points
				</Button>
				<Button
					appearance="outline"
					onClick={() => { setCleared(false); setAdded([]); }}
				>
					Reset points
				</Button>
			</div>
			<div class={styles.surface}>
				<Canvas
					aria-label="Quadtree canvas"
					draw={draw()}
					onClick={event => {
						const point = pointerPosition(event);
						setCenter(point);
						addPoint(point);
					}}
					onPointerMove={event => setCenter(pointerPosition(event))}
					onResize={setSize}
				/>
			</div>
			<p class={styles.stats}>
				<span>
					Stored: <output aria-label="Stored points">
						{index().accepted.length}
					</output>
				</span>
				<span>
					Rejected: <output aria-label="Rejected points">
						{index().rejected.length}
					</output>
				</span>
				<span>
					Nodes: <output aria-label="Tree nodes">{index().nodes}</output>
				</span>
				<span>
					Query matches: <output aria-label="Query matches">{matches().length}</output>
				</span>
				<span>
					Full scan matches: <output aria-label="Full scan matches">{scanMatches()}</output>
				</span>
			</p>
		</section>
	);
}

const meta = {
	args: {
		capacity: 4,
		count: 180,
		depthLimit: 10,
		distribution: "uniform",
		querySize: 90,
		seed: 42,
		shape: "circle",
		showTree: true
	},
	argTypes: {
		capacity: {
			control: {
				max: 20,
				min: 1,
				step: 1,
				type: "range"
			},
			description: "Points a leaf accepts before subdivision."
		},
		count: { control: {
			max: 600,
			min: 0,
			step: 10,
			type: "range"
		} },
		depthLimit: {
			control: {
				max: 12,
				min: 1,
				step: 1,
				type: "range"
			},
			description: "At the maximum depth, full leaves reject further insertions."
		},
		distribution: {
			control: "select",
			options: [ "uniform", "clustered" ]
		},
		querySize: {
			control: {
				max: 200,
				min: 20,
				step: 5,
				type: "range"
			},
			description: "Circle radius or half the rectangle side, in logical pixels."
		},
		seed: { control: {
			max: 10000,
			min: 1,
			step: 1,
			type: "number"
		} },
		shape: {
			control: "select",
			options: [ "circle", "rectangle" ]
		},
		showTree: { control: "boolean" }
	},
	component: QueryPlayground,
	id: "quadtree-spatial-queries",
	parameters: { docs: { description: { component: "The actual QuadTree, Circle, and Rectangle APIs with repeatable point fixtures. Compare spatial query results with a complete scan of accepted points. Clear and reset demonstrate rebuilding the index; point insertion reports rejected items rather than silently hiding them." } } },
	tags: [ "autodocs" ],
	title: "Simulations/Quadtree"
} satisfies Meta<typeof QueryPlayground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CircleQuery: Story = {};
export const RectangleQuery: Story = { args: { shape: "rectangle" } };
export const ClusteredPoints: Story = { args: {
	count: 300,
	distribution: "clustered"
} };
export const CapacityLimit: Story = { args: {
	capacity: 1,
	count: 100,
	depthLimit: 2,
	distribution: "clustered"
} };
export const EmptyTree: Story = { args: { count: 0 } };

function createRenderer({ accepted, rejected, tree }: { accepted: Point[]; rejected: Point[]; tree: QuadTree }, query: Circle | Rectangle, selected: Set<Point>, showTree: boolean): Renderer {
	function draw({ context, height, width }: RenderArguments) {
		context.fillStyle = "#0f172a";
		context.fillRect(0, 0, width, height);

		if (showTree) {
			context.save();
			context.globalAlpha = 0.45;
			tree.render(context);
			context.restore();
		}

		context.strokeStyle = "#fbbf24";
		context.fillStyle = "rgb(251 191 36 / 8%)";
		context.lineWidth = 2;
		context.beginPath();

		if (query instanceof Circle) {
			context.arc(query.x, query.y, query.r, 0, Math.PI * 2);
		} else {
			context.rect(query.x, query.y, query.w, query.h);
		}

		context.fill();
		context.stroke();

		for (const point of accepted) {
			context.fillStyle = selected.has(point) ? "#5eead4" : "#818cf8";
			context.beginPath();
			context.arc(point.x, point.y, selected.has(point) ? 4 : 3, 0, Math.PI * 2);
			context.fill();
		}

		context.strokeStyle = "#fb7185";

		for (const point of rejected) {
			context.beginPath();
			context.moveTo(point.x - 3, point.y - 3);
			context.lineTo(point.x + 3, point.y + 3);
			context.moveTo(point.x + 3, point.y - 3);
			context.lineTo(point.x - 3, point.y + 3);
			context.stroke();
		}
	}

	return draw;
}
