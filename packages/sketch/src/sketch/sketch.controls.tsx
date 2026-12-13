import { Show } from "solid-js";
import { Button } from "ui";
import { IconDownload, IconFullscreen, IconPause, IconPlay, IconReset, IconStep, IconStop } from "ui/icons";

import { useSketch } from "./sketch.context";

import styles from "./sketch.module.css";

interface Props {
	onReset?: VoidFunction;
	onStop?: VoidFunction;
}

export function SketchControls(props: Props) {
	const { handleDownload, handleFullscreen, handleStep, handleTogglePlay, state } = useSketch();

	return (
		<fieldset aria-label="Sketch controls" class={styles.controls}>
			<Button
				appearance="outline"
				aria-label="Reset sketch"
				icon
				onClick={props.onReset}
				title="Reset sketch"
			>
				<IconReset />
			</Button>
			<Button
				appearance="outline"
				aria-label={state.loop ? "Pause" : "Play"}
				disabled={Boolean(state.error)}
				icon
				onClick={handleTogglePlay}
				title={state.loop ? "Pause" : "Play"}
			>
				<Show when={state.loop} fallback={<IconPlay />}>
					<IconPause />
				</Show>
			</Button>
			<Button
				appearance="outline"
				aria-label="Step one frame"
				disabled={state.loop || Boolean(state.error)}
				icon
				onClick={handleStep}
				title="Step one frame"
			>
				<IconStep />
			</Button>
			<Button
				appearance="outline"
				aria-label="Stop sketch"
				icon
				onClick={props.onStop}
				title="Stop sketch"
			>
				<IconStop />
			</Button>
			<Button
				appearance="outline"
				aria-label="Download PNG"
				disabled={state.stopped}
				icon
				onClick={handleDownload}
				title="Download PNG"
			>
				<IconDownload />
			</Button>
			<Button
				appearance="outline"
				aria-label={state.fullscreen ? "Exit fullscreen" : "Fullscreen"}
				icon
				onClick={handleFullscreen}
				title={state.fullscreen ? "Exit fullscreen" : "Fullscreen"}
			>
				<IconFullscreen />
			</Button>
		</fieldset>
	);
}
