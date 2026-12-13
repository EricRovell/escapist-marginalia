import { createEffect, createSignal, Show } from "solid-js";
import { expect, userEvent, waitFor, within } from "storybook/test";

import type { Meta, StoryObj } from "storybook-solidjs-vite";

import { createModelContext, Sketch } from "./index";

import type { CreateSketch } from "./index";

interface PlaygroundProps {
	autoclear: boolean;
	color: string;
	hideControls: boolean;
	loop?: boolean;
	radius: number;
	speed: number;
}

function Playground(props: PlaygroundProps) {
	const createSketch: CreateSketch = () => {
		return {
			draw: ({ context, elapsedTime, height, width }) => {
				const phase = elapsedTime * props.speed * 0.0006;
				const orbit = Math.min(width, height) * 0.32;

				for (let index = 0; index < 3; index++) {
					const angle = phase + index * Math.PI * 2 / 3;
					context.fillStyle = props.color;
					context.beginPath();
					context.arc(width / 2 + Math.cos(angle) * orbit, height / 2 + Math.sin(angle * 2) * orbit, props.radius, 0, Math.PI * 2);
					context.fill();
				}
			}
		};
	};

	return (
		<Sketch
			aria-label="Orbit sketch"
			autoclear={props.autoclear}
			createSketch={createSketch}
			hideControls={props.hideControls}
			loop={props.loop}
		/>
	);
}

const meta = {
	args: {
		autoclear: true,
		color: "#7864d9",
		hideControls: false,
		loop: true,
		radius: 8,
		speed: 1
	},
	argTypes: {
		autoclear: {
			control: "boolean",
			description: "Clear the previous frame. Disable to accumulate trails."
		},
		color: { control: "color" },
		hideControls: { control: "boolean" },
		loop: {
			control: "boolean",
			description: "Start playing or paused; toolbar controls can change playback."
		},
		radius: { control: {
			max: 30,
			min: 1,
			step: 1,
			type: "range"
		} },
		speed: { control: {
			max: 5,
			min: 0.1,
			step: 0.1,
			type: "range"
		} }
	},
	component: Playground,
	parameters: {
		docs: {
			description: {
				component: "A fresh renderer closure per reset, shared playback controls, resize handling, PNG export, and fullscreen. Change the controls to explore the sketch. Double-click the canvas to pause or play. Fullscreen preserves the same canvas, simulation, and playback state. Pause and step one frame at a time."
			}
		}
	},
	tags: [ "autodocs" ],
	title: "Sketch/Playground"
} satisfies Meta<typeof Playground>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Animated: Story = {};

export const AccumulatingTrails: Story = {
	args: {
		autoclear: false,
		radius: 2,
		speed: 2
	}
};

export const InitiallyPaused: Story = {
	args: { loop: false },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(canvas.getByRole("button", { name: "Play" })).toBeVisible();
	}
};

export const WithoutControls: Story = {
	args: { hideControls: true },
	play: async ({ canvasElement }) => {
		await expect(within(canvasElement).queryByRole("group", { name: "Sketch controls" })).not.toBeInTheDocument();
	}
};

export const PlaybackChecks: Story = {
	play: async ({ canvasElement, step }) => {
		const canvas = within(canvasElement);
		await step("Pause and resume", async () => {
			await userEvent.click(await canvas.findByRole("button", { name: "Pause" }));
			await expect(canvas.getByRole("button", { name: "Play" })).toBeVisible();
			await userEvent.click(canvas.getByRole("button", { name: "Play" }));
			await expect(canvas.getByRole("button", { name: "Pause" })).toBeVisible();
		});
		await step("Stop, reset, and play again", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Stop sketch" }));
			await expect(canvas.getByRole("button", { name: "Download PNG" })).toBeDisabled();
			await userEvent.click(canvas.getByRole("button", { name: "Reset sketch" }));
			await expect(canvas.getByRole("button", { name: "Download PNG" })).toBeEnabled();
			await userEvent.click(canvas.getByRole("button", { name: "Play" }));
			await expect(canvas.getByRole("button", { name: "Pause" })).toBeVisible();
		});
		await step("Open and close fullscreen", async () => {
			await userEvent.click(canvas.getByRole("button", { name: "Fullscreen" }));
			const page = within(canvasElement.ownerDocument.body);
			await expect(page.getByRole("dialog", { name: "Fullscreen sketch" })).toBeVisible();
			await userEvent.click(page.getByRole("button", { name: "Close fullscreen" }));
			await waitFor(async () => {
				await expect(page.queryByRole("dialog", { name: "Fullscreen sketch" })).not.toBeInTheDocument();
			});
		});
		canvasElement.dataset.playbackChecked = "true";
	}
};

function LifecycleView(props: { fps?: number; loop?: boolean }) {
	const [ mounted, setMounted ] = createSignal(true);
	const [ factories, setFactories ] = createSignal(0);
	const [ setups, setSetups ] = createSignal(0);
	const [ resizes, setResizes ] = createSignal(0);
	const [ cleanups, setCleanups ] = createSignal(0);
	const [ disposals, setDisposals ] = createSignal(0);
	const [ frame, setFrame ] = createSignal(0);
	const [ elapsed, setElapsed ] = createSignal(0);
	const createSketch: CreateSketch = () => {
		createEffect(() => undefined, () => {
			setFactories(value => value + 1);
		});

		return {
			dispose: () => setDisposals(value => value + 1),
			draw: ({ context, elapsedTime, frame, height, width }) => {
				setFrame(frame);
				setElapsed(elapsedTime);
				context.fillStyle = "#7864d9";
				context.fillRect(width / 2 - 20 + frame % 100, height / 2 - 20, 40, 40);
			},
			resize: () => setResizes(value => value + 1),
			setup: () => {
				setSetups(value => value + 1);

				return () => setCleanups(value => value + 1);
			}
		};
	};

	return (
		<section>
			<p>
				Factories: <output aria-label="Factory runs">{factories()}</output>{" / "}
				Setup: <output aria-label="Setup runs">{setups()}</output>{" / "}
				Resize: <output aria-label="Resize runs">{resizes()}</output>{" / "}
				Cleanup: <output aria-label="Cleanup runs">{cleanups()}</output>{" / "}
				Disposal: <output aria-label="Dispose runs">{disposals()}</output>{" / "}
				Frame: <output aria-label="Frame">{frame()}</output>{" / "}
				Elapsed: <output aria-label="Elapsed time">{elapsed().toFixed(3)}</output> ms
			</p>
			<button
				onClick={() => setMounted(value => !value)}
				type="button"
			>
				{mounted() ? "Unmount sketch" : "Mount sketch"}
			</button>
			<Show when={mounted()}>
				<Sketch
					autoclear
					createSketch={createSketch}
					fps={props.fps}
					loop={props.loop}
				/>
			</Show>
		</section>
	);
}

function RecoveryView() {
	let attempts = 0;
	const createSketch: CreateSketch = () => {
		const fail = attempts++ === 0;

		return {
			draw: ({ context, height, width }) => {
				if (fail) {
					throw new Error("Example renderer failure");
				}

				context.fillStyle = "#7864d9";
				context.fillRect(width / 2 - 20, height / 2 - 20, 40, 40);
			}
		};
	};

	return <Sketch autoclear createSketch={createSketch} loop={false} />;
}

const modelDefaults: { note?: string; radius: number; values: number[] } = {
	radius: 8,
	values: [ 1, 2 ]
};
const { ModelProvider, useModel } = createModelContext(modelDefaults);

function ModelView() {
	const { model, resetModel, setModel } = useModel();

	return (
		<section>
			<label>
				Radius <input
					aria-label="Model radius"
					max="30"
					min="1"
					onInput={event => setModel(draft => {
						draft.radius = event.currentTarget.valueAsNumber;
					})}
					type="range"
					value={model.radius}
				/>
			</label>
			<button
				onClick={() => setModel(draft => {
					draft.note = "Added while exploring";
					draft.values = [ 1, 2, 3 ];
				})}
				type="button"
			>
				Extend model
			</button>
			<button onClick={resetModel} type="button">Reset model</button>
			<output aria-label="Model snapshot">
				{JSON.stringify(model)}
			</output>
			<Sketch
				autoclear
				createSketch={() => ({
					draw: ({ context, height, width }) => {
						context.fillStyle = "#7864d9";
						context.beginPath();
						context.arc(width / 2, height / 2, model.radius, 0, Math.PI * 2);
						context.fill();
					}
				})}
			/>
		</section>
	);
}

export const LifecycleAndStepping: Story = {
	parameters: { controls: { disable: true } },
	render: () => <LifecycleView loop={false} />
};

export const MotionPreference: Story = {
	parameters: { controls: { disable: true } },
	render: () => <LifecycleView />
};

export const ErrorRecovery: Story = {
	parameters: { controls: { disable: true } },
	render: () => <RecoveryView />
};

export const ModelControls: Story = {
	parameters: { controls: { disable: true } },
	render: () => <ModelProvider><ModelView /></ModelProvider>
};
function FullscreenResolutionView() {
	const [ setups, setSetups ] = createSignal(0);
	const createSketch: CreateSketch = () => ({
		setup: ({ context, height, width }) => {
			setSetups(value => value + 1);
			context.fillStyle = "#0f172a";
			context.fillRect(0, 0, width, height);
			context.strokeStyle = "#5eead4";
			context.lineWidth = 1;

			for (let offset = 20; offset < Math.min(width, height) / 2; offset += 12) {
				context.beginPath();
				context.arc(width / 2, height / 2, offset, 0, Math.PI * 2);
				context.stroke();
			}

			context.fillStyle = "#f8fafc";
			context.font = "16px system-ui";
			context.fillText("Sharp in fullscreen", 16, 32);
		}
	});

	return (
		<section style={{ "max-width": "400px" }}>
			<p>
				This drawing paints once in a narrow container. Open fullscreen to inspect the text and thin lines.
			</p>
			<Sketch
				aria-label="Fullscreen resolution check"
				createSketch={createSketch}
				loop={false}
			/>
			<p>
				Setup runs: <output aria-label="Setup runs">{setups()}</output>
			</p>
		</section>
	);
}

export const FullscreenResolution: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: "A setup-only drawing prepared for fullscreen resolution from its first paint. Enlargement preserves the same bitmap and setup runs only once, including on high-DPI screens." } }
	},
	render: () => <FullscreenResolutionView />
};

export const FrameRateLimit: Story = {
	parameters: {
		controls: { disable: true },
		docs: { description: { story: "Playback targets 20 FPS through the fps prop. The toolbar has no frame-rate control. Pausing, stepping, reset, and fullscreen keep their usual behavior." } }
	},
	render: () => <LifecycleView fps={20} />
};
