import { createRandom } from "@escapist/storybook";
import { Canvas, Sketch, SketchProvider, useSketch } from "sketch";
import { createMemo, createSignal, For } from "solid-js";

import type { CreateSketch, Renderer } from "sketch";
import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { Chaos, createPolygon, subsets } from "./index";

import type { VerticeRestrictionRule } from "./index";

import styles from "@escapist/storybook/exploration.module.css";

interface ChaosGameProps {
	coefficient: number;
	color: string;
	colorByVertex: boolean;
	distance: number;
	factor: boolean;
	loop: boolean;
	pointLimit: number;
	pointSize: number;
	pointsPerFrame: number;
	restrictions: VerticeRestrictionRule[];
	rotation: number;
	seed: number;
	showPath: boolean;
	showPolygon: boolean;
	sides: number;
}

function ChaosGameView(props: ChaosGameProps) {
	const { handlePlayState } = useSketch();
	const [ plotted, setPlotted ] = createSignal(0);
	const [ lastVertex, setLastVertex ] = createSignal<null | number>(null);
	const factory = createMemo<CreateSketch>(() => {
		const settings = {
			coefficient: props.coefficient,
			color: props.color,
			colorByVertex: props.colorByVertex,
			distance: props.distance,
			factor: props.factor,
			pointLimit: props.pointLimit,
			pointSize: props.pointSize,
			restrictions: props.restrictions,
			rotation: props.rotation,
			seed: props.seed,
			showPath: props.showPath,
			showPolygon: props.showPolygon,
			sides: props.sides
		};

		return () => {
			let chaos: Chaos;

			return {
				draw: ({ context, frame }) => {
					// The initial paint shows the polygon; only playback or stepping adds points.
					if (frame === 0) {
						return;
					}

					const count = Math.min(props.pointsPerFrame, settings.pointLimit - chaos.counter);

					for (let index = 0; index < count; index++) {
						const previous = chaos.position;
						const { position, verticeIndex } = chaos.move();

						if (settings.showPath) {
							context.strokeStyle = "rgb(125 211 252 / 25%)";
							context.lineWidth = 0.75;
							context.beginPath();
							context.moveTo(previous.x, previous.y);
							context.lineTo(position.x, position.y);
							context.stroke();
						}

						context.fillStyle = settings.colorByVertex ? `hsl(${verticeIndex * 360 / settings.sides} 80% 70%)` : settings.color;
						context.beginPath();
						context.arc(position.x, position.y, settings.pointSize, 0, Math.PI * 2);
						context.fill();
					}

					setPlotted(chaos.counter);
					setLastVertex(chaos.moveData.verticeIndex + 1);

					if (chaos.counter >= settings.pointLimit) {
						handlePlayState(false);
					}
				},
				setup: ({ context, height, width }) => {
					const polygon = createPolygon(settings.sides, Math.min(width, height) * 0.43, { angle: settings.rotation * Math.PI / 180 });
					chaos = new Chaos(polygon, {
						distances: settings.restrictions,
						random: createRandom(settings.seed),
						step: {
							factor: settings.factor,
							value: settings.factor ? settings.coefficient : settings.distance
						}
					});
					setPlotted(0);
					setLastVertex(null);
					context.fillStyle = "#0f172a";
					context.fillRect(0, 0, width, height);
					context.translate(width / 2, height / 2);

					if (settings.showPolygon) {
						context.strokeStyle = "rgb(203 213 225 / 45%)";
						context.lineWidth = 1;
						context.beginPath();

						for (const [ index, vertex ] of polygon.vertices.entries()) {
							if (index === 0) {
								context.moveTo(vertex.x, vertex.y);
							} else {
								context.lineTo(vertex.x, vertex.y);
							}
						}

						context.closePath();
						context.stroke();
					}
				}
			};
		};
	});

	return (
		<section class={styles.panel}>
			<p class={styles.hint}>
				Watch random vertex choices build a pattern. Pause and step to add one batch of points. Reset repeats the same seeded choices; playback pauses at the point limit. Changing the pattern controls starts a fresh drawing.
			</p>
			<div>
				<Sketch
					aria-label="Chaos game"
					autoclear={false}
					createSketch={factory()}
					loop={props.loop}
				/>
			</div>
			<p class={styles.stats}>
				<span>
					Points: <output aria-label="Points plotted">{plotted()}</output> / {props.pointLimit}
				</span>
				<span>
					Vertices: <output aria-label="Polygon vertices">{props.sides}</output>
				</span>
				<span>
					Last vertex: <output aria-label="Last vertex">
						{lastVertex() ?? "None"}
					</output>
				</span>
			</p>
			<p class={styles.hint}>
				Vertex choices: <output aria-label="Vertex restrictions">
					{props.restrictions.length === 0 ? "Any vertex" : props.restrictions.map(rule => `${rule.forbidden ? "Avoid" : "Allow"} offsets { ${rule.values.join(", ")} } from ${-rule.index} choice(s) ago`).join("; ")}
				</output>. Offsets wrap around the polygon; an offset equal to the number of vertices returns to the same vertex.
			</p>
		</section>
	);
}

function ChaosGamePlayground(props: ChaosGameProps) {
	return <SketchProvider><ChaosGameView {...props} /></SketchProvider>;
}

const meta = {
	args: {
		coefficient: 0.5,
		color: "#f8fafc",
		colorByVertex: false,
		distance: 30,
		factor: true,
		loop: true,
		pointLimit: 7500,
		pointSize: 0.75,
		pointsPerFrame: 100,
		restrictions: [],
		rotation: 0,
		seed: 42,
		showPath: false,
		showPolygon: true,
		sides: 3
	},
	argTypes: {
		coefficient: {
			control: {
				max: 0.5,
				min: 0.1,
				step: 0.01,
				type: "range"
			},
			description: "The package's coefficient recurrence: next = (current + vertex) × coefficient. At 0.5 this is a midpoint move.",
			if: { arg: "factor" }
		},
		color: {
			control: "color",
			if: {
				arg: "colorByVertex",
				truthy: false
			}
		},
		colorByVertex: {
			control: "boolean",
			description: "Color each point by the chosen vertex."
		},
		distance: {
			control: {
				max: 100,
				min: 1,
				step: 1,
				type: "range"
			},
			description: "Distance per move in logical pixels.",
			if: {
				arg: "factor",
				truthy: false
			}
		},
		factor: {
			control: "boolean",
			description: "Use the coefficient recurrence; disable for fixed-distance jumps."
		},
		loop: { control: "boolean" },
		pointLimit: { control: {
			max: 100000,
			min: 100,
			step: 100,
			type: "number"
		} },
		pointSize: { control: {
			max: 3,
			min: 0.25,
			step: 0.05,
			type: "range"
		} },
		pointsPerFrame: {
			control: {
				max: 500,
				min: 1,
				step: 1,
				type: "range"
			},
			description: "Points added by each animation frame or manual step."
		},
		restrictions: {
			control: "object",
			description: "Article rules: index -1 refers to the last choice, -2 to the penultimate. Values are cyclic vertex offsets; forbidden switches from allowed to excluded offsets."
		},
		rotation: { control: {
			max: 360,
			min: 0,
			step: 1,
			type: "range"
		} },
		seed: { control: {
			max: 10000,
			min: 1,
			step: 1,
			type: "number"
		} },
		showPath: {
			control: "boolean",
			description: "Connect successive positions to inspect the walk."
		},
		showPolygon: { control: "boolean" },
		sides: { control: {
			max: 10,
			min: 3,
			step: 1,
			type: "range"
		} }
	},
	component: ChaosGamePlayground,
	id: "chaos-game-playground",
	parameters: { docs: { description: { component: "Follow the article from midpoint rules and plain/colored triangles to the unrestricted square, polygon density maps, vertex restriction sets, earlier-choice rules, and step-size experiments. Presets use the article's point limits and exact cyclic offset sets with the real Chaos API. Reset repeats the seeded choices." } } },
	tags: [ "autodocs" ],
	title: "Simulations/Chaos Game"
} satisfies Meta<typeof ChaosGamePlayground>;

export default meta;
type Story = StoryObj<typeof meta>;

function RestrictionSubsetExplorer(props: ChaosGameProps) {
	const [ selected, setSelected ] = createSignal(6);
	const choices = createMemo(() => subsets(Array.from({ length: props.sides }, (_, index) => index + 1), false));
	const selectedIndex = () => Math.min(selected(), choices().length - 1);
	const restrictions = createMemo<VerticeRestrictionRule[]>(() => [ {
		index: -1,
		values: choices()[selectedIndex()]
	} ]);

	return (
		<section class={styles.panel}>
			<div class={styles.toolbar}>
				<label class={styles.field}>
					Allowed vertex offsets
					<select
						aria-label="Allowed vertex offsets"
						onChange={event => setSelected(Number(event.currentTarget.value))}
						value={selectedIndex()}
					>
						<For each={choices()}>
							{(values, index) => <option value={index()}>{`{ ${values.join(", ")} }`}</option>}
						</For>
					</select>
				</label>
				<p>
					Nonempty restriction sets: <output aria-label="Restriction combinations">
						{choices().length}
					</output>
				</p>
			</div>
			<ChaosGamePlayground {...props} restrictions={restrictions()} />
		</section>
	);
}

function PolygonDensityMap(props: Pick<ChaosGameProps, "rotation" | "sides">) {
	const draw = createMemo<Renderer>(() => {
		const sides = props.sides;
		const rotation = props.rotation;

		return ({ context, height, width }) => {
			const polygon = createPolygon(sides, Math.min(width, height) * 0.43, { angle: rotation * Math.PI / 180 });
			context.fillStyle = "#0f172a";
			context.fillRect(0, 0, width, height);
			context.translate(width / 2, height / 2);

			for (const [ index, vertex ] of polygon.vertices.entries()) {
				context.beginPath();

				for (const [ pointIndex, point ] of polygon.vertices.entries()) {
					const x = (point.x + vertex.x) / 2;
					const y = (point.y + vertex.y) / 2;

					if (pointIndex === 0) {
						context.moveTo(x, y);
					} else {
						context.lineTo(x, y);
					}
				}

				context.closePath();
				context.fillStyle = `hsl(${index * 360 / sides} 80% 70% / 35%)`;
				context.strokeStyle = `hsl(${index * 360 / sides} 80% 70%)`;
				context.lineWidth = 1;
				context.fill();
				context.stroke();
			}

			context.beginPath();

			for (const [ index, vertex ] of polygon.vertices.entries()) {
				if (index === 0) {
					context.moveTo(vertex.x, vertex.y);
				} else {
					context.lineTo(vertex.x, vertex.y);
				}
			}

			context.closePath();
			context.strokeStyle = "#f8fafc";
			context.stroke();
		};
	});

	return (
		<section class={styles.panel}>
			<p class={styles.hint}>
				Each colored copy maps the polygon halfway toward one vertex. Compare the gaps in a triangle, the square's complete coverage, and the overlaps in larger polygons using the sides control.
			</p>
			<div class={styles.surface}>
				<Canvas aria-label="Polygon density map" draw={draw()} />
			</div>
			<p class={styles.stats}>
				Half-size polygon copies: <output aria-label="Polygon copies">{props.sides}</output>
			</p>
		</section>
	);
}

export const PausedForStepping: Story = {
	args: {
		loop: false,
		pointLimit: 3000,
		pointSize: 2,
		pointsPerFrame: 1,
		showPath: true
	},
	name: "Step By Step",
	parameters: { docs: { description: { story: "The article's rules demonstration. Step through midpoint moves and follow the connecting path before letting the pattern accumulate." } } }
};

export const SierpinskiTriangle: Story = {
	parameters: { docs: { description: { story: "The article's first result: 7,500 midpoint moves in a triangle, with a single point color." } } }
};

export const ColoredTriangle: Story = {
	args: { colorByVertex: true },
	parameters: { docs: { description: { story: "The same 7,500-point triangle, colored by the chosen vertex to reveal its three smaller copies." } } }
};

export const UnrestrictedSquare: Story = {
	args: {
		colorByVertex: true,
		sides: 4
	},
	parameters: { docs: { description: { story: "The article's unrestricted square. Compare its filled area with the triangle's gaps and with the restricted squares below." } } }
};

export const DensityMap: Story = {
	args: { sides: 4 },
	parameters: {
		controls: { include: [ "sides", "rotation" ] },
		docs: { description: { story: "The article's polygon density map: one half-size copy per vertex. No random sampling is needed to inspect gaps, coverage, and overlap." } }
	},
	render: args => <PolygonDensityMap {...args} />
};

export const RestrictedSquare: Story = {
	args: {
		colorByVertex: true,
		restrictions: [ {
			index: -1,
			values: [ 1, 2, 3 ]
		} ],
		showPolygon: false,
		sides: 4
	},
	name: "Square No Repeat",
	parameters: { docs: { description: { story: "The first SquareRestrictions preset: allowed offsets {1, 2, 3} from the last choice exclude an immediate repeat." } } }
};

export const SquareNoBackwardNeighbor: Story = {
	args: {
		colorByVertex: true,
		restrictions: [ {
			index: -1,
			values: [ 1, 2, 4 ]
		} ],
		showPolygon: false,
		sides: 4
	},
	parameters: { docs: { description: { story: "The second SquareRestrictions preset, exactly as implemented in the article: allow {1, 2, 4}, excluding offset 3 (the backward neighbor). Offset 4 permits repeating the same vertex." } } }
};

export const SquareNoOppositeVertex: Story = {
	args: {
		colorByVertex: true,
		restrictions: [ {
			index: -1,
			values: [ 1, 3, 4 ]
		} ],
		showPolygon: false,
		sides: 4
	},
	parameters: { docs: { description: { story: "The third SquareRestrictions preset: allow {1, 3, 4}, excluding the diagonally opposite vertex at offset 2." } } }
};

export const RestrictionSubsets: Story = {
	args: {
		colorByVertex: true,
		pointLimit: 4500,
		showPolygon: false,
		sides: 4
	},
	argTypes: { restrictions: { control: false } },
	parameters: { docs: { description: { story: "Explore every nonempty allowed-offset subset, using the package's subsets API. There are 7 sets for a triangle, 15 for a square, and 31 for a pentagon. Choose a set above the canvas." } } },
	render: args => <RestrictionSubsetExplorer {...args} />
};

export const EarlierChoiceRestrictions: Story = {
	args: {
		colorByVertex: true,
		pointLimit: 12000,
		restrictions: [ {
			forbidden: true,
			index: -1,
			values: [ 1 ]
		}, {
			forbidden: true,
			index: -2,
			values: [ 3 ]
		} ],
		showPolygon: false,
		sides: 4
	},
	parameters: { docs: { description: { story: "The article's RandomRestriction starting rules: forbid offset {1} from the last choice and {3} from the penultimate. Edit the restriction array to explore deeper history." } } }
};

export const PolygonFlower: Story = {
	args: {
		coefficient: 3 / (4 + 3),
		colorByVertex: true,
		pointLimit: 10000,
		showPolygon: false,
		sides: 4
	},
	parameters: { docs: { description: { story: "The article's flower coefficient, 3 / (n + 3), applied to a square (3/7). Compare this pattern with the unrestricted square at 0.5." } } }
};

export const Pentagon: Story = {
	args: {
		coefficient: 3 / (5 + 3),
		colorByVertex: true,
		pointLimit: 10000,
		sides: 5
	},
	name: "Pentagon Flower",
	parameters: { docs: { description: { story: "The same flower coefficient for five sides: 3/8, following the article's polygon generalization." } } }
};

export const FixedDistance: Story = {
	args: {
		colorByVertex: true,
		distance: 30,
		factor: false,
		pointLimit: 10000,
		showPolygon: false,
		sides: 4
	},
	parameters: { docs: { description: { story: "The article's absolute-step experiment: move 30 logical pixels toward each chosen vertex. Adjust distance and sides to compare with coefficient-based movement." } } }
};
