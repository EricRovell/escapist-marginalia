import { Show } from "solid-js";
import { Button } from "ui";
import { IconDownload, IconFullscreen, IconPause, IconPlay, IconReset, IconStep, IconStop } from "ui/icons";

import type { createPlayback } from "../solid";

import styles from "./sketch.module.css";

interface Props {
	fullscreen: boolean;
	onDownload: VoidFunction;
	onFullscreen: VoidFunction;
	onReset: VoidFunction;
	onStop: VoidFunction;
	player: ReturnType<typeof createPlayback>;
}

export function SketchControls(props: Props) {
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
				aria-label={props.player.playing() ? "Pause" : "Play"}
				disabled={Boolean(props.player.error())}
				icon
				onClick={props.player.toggle}
				title={props.player.playing() ? "Pause" : "Play"}
			>
				<Show when={props.player.playing()} fallback={<IconPlay />}>
					<IconPause />
				</Show>
			</Button>
			<Button
				appearance="outline"
				aria-label="Step one frame"
				disabled={props.player.playing() || Boolean(props.player.error())}
				icon
				onClick={props.player.step}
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
				disabled={props.player.stopped()}
				icon
				onClick={props.onDownload}
				title="Download PNG"
			>
				<IconDownload />
			</Button>
			<Button
				appearance="outline"
				aria-label={props.fullscreen ? "Exit fullscreen" : "Fullscreen"}
				icon
				onClick={props.onFullscreen}
				title={props.fullscreen ? "Exit fullscreen" : "Fullscreen"}
			>
				<IconFullscreen />
			</Button>
		</fieldset>
	);
}
