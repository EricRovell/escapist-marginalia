import { createEffect, omit, Show } from "solid-js";
import { Button } from "ui";
import { setAttribute } from "utils";

import { Canvas } from "../canvas";
import { ModalFullscreen } from "../modal-fullscreen/modal-fullscreen";
import { SketchControls } from "./sketch-controls";
import { createSketchState } from "./sketch-state";

import type { SketchProps } from "./sketch-types";

import styles from "./sketch.module.css";

export function Sketch(props: SketchProps) {
	const rest = omit(props, "class", "loop", "onReset", "onError", "onIntersect", "onResize", "pixelRatio", "player", "ref", "createSketch", "hideControls");
	const state = createSketchState(props);

	let canvas!: HTMLCanvasElement;
	let inlineHost!: HTMLDivElement;
	let fullscreenHost!: HTMLDivElement;

	function download() {
		const link = document.createElement("a");
		link.download = "canvas.png";
		link.href = canvas.toDataURL();
		link.click();
	}

	// Construct once under this owner; moving the stage never disposes its renderer.
	const stage = (
		<div class={styles.stage}>
			<figure class={styles.figure}>
				<Canvas
					{...rest}
					class={[ styles.canvas, props.class ]}
					controlsRef={state.player().view.connect}
					data-paused={setAttribute(state.player().isPaused())}
					loop={state.player().playing()}
					onDblClick={state.player().toggle}
					onError={state.player().view.fail}
					onIntersect={state.handleIntersect}
					onResize={state.handleResize}
					pixelRatio={state.pixelRatio()}
					ref={element => {
						canvas = element;
						props.ref?.(canvas);
					}}
					resizeToContainer={!state.fullscreen()}
					{...state.definition()}
				/>
				<Show when={state.player().error()}>
					<div class={styles.error} role="alert">
						<p>Sketch failed: {state.player().error()?.message}</p>
						<Button appearance="outline" onClick={state.reset}>
							Retry sketch
						</Button>
					</div>
				</Show>
			</figure>
			<Show when={!props.hideControls}>
				<SketchControls
					fullscreen={state.fullscreen()}
					onDownload={download}
					onFullscreen={state.toggleFullscreen}
					onReset={state.reset}
					onStop={state.stop}
					player={state.player()}
				/>
			</Show>
		</div>
	);

	createEffect(state.fullscreen, open => {
		const host = open ? fullscreenHost : inlineHost;

		if (stage instanceof HTMLElement && stage.parentNode !== host) {
			host.appendChild(stage);
		}
	});

	return (
		<article class={styles.root}>
			<div class={styles.host} ref={inlineHost}>{stage}</div>
			<ModalFullscreen
				aria-label="Fullscreen sketch"
				onClose={state.closeFullscreen}
				open={state.fullscreen()}
			>
				<div class={styles.host} ref={fullscreenHost} />
			</ModalFullscreen>
		</article>
	);
}
