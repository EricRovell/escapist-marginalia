import { batch, createEffect, createMemo, createSignal, onCleanup, Show, splitProps, untrack, useContext } from "solid-js";
import { Button } from "ui";
import { classnames, setAttribute } from "utils";

import { Canvas, type CanvasProps } from "../canvas";
import { ModalFullscreen } from "../modal-fullscreen/modal-fullscreen";
import { SketchContext, SketchProvider, useSketch } from "./sketch.context";
import { SketchControls } from "./sketch.controls";

import type { CreateSketch } from "./sketch.types";

import styles from "./sketch.module.css";

export interface SketchProps extends Omit<CanvasProps, "dispose" | "draw" | "height" | "onReset" | "resize" | "resizeToContainer" | "setup" | "step" | "width"> {
	createSketch: CreateSketch;
	hideControls?: boolean;
	onReset?: VoidFunction;
}

export function Sketch(props: SketchProps) {
	const context = useContext(SketchContext);
	return <>{context ? <SketchView {...props} /> : <SketchProvider><SketchView {...props} /></SketchProvider>}</>;
}

function SketchView(allProps: SketchProps) {
	const [ props, rest ] = splitProps(allProps, [ "class", "loop", "onReset", "onError", "onIntersect", "onResize", "pixelRatio", "ref", "createSketch", "hideControls" ]);
	const [ revision, setRevision ] = createSignal(0);
	const [ resolutionScale, setResolutionScale ] = createSignal(1);

	const pixelRatio = createMemo(() => {
		const ratio = props.pixelRatio ?? (globalThis.devicePixelRatio || 1);
		return (Number.isFinite(ratio) && ratio > 0 ? ratio : 1) * resolutionScale();
	});

	const handleResize: NonNullable<CanvasProps["onResize"]> = size => {
		// Prepare every pixel for fullscreen before drawing; resizing a live bitmap would erase it.
		const scale = Math.min((globalThis.innerWidth || size.width) / size.width, (globalThis.innerHeight || size.height) / size.height);
		setResolutionScale(Math.max(1, scale));
		props.onResize?.(size);
	};

	const {
		handleError, handleIntersect, handlePlayState, handleTogglePlay,
		isPaused, setCanvasRef, setFullscreen, setState, state
	} = useSketch();

	let inlineHost!: HTMLDivElement;
	let fullscreenHost!: HTMLDivElement;

	const reportError = (error: Error) => {
		handleError(error);
		props.onError?.(error);
	};

	const definition = createMemo(() => {
		revision();
		const factory = props.createSketch;

		return untrack(() => {
			try {
				return factory();
			} catch (error) {
				reportError(error instanceof Error ? error : new Error(String(error)));
				return {};
			}
		});
	});

	createEffect(() => handlePlayState(props.loop ?? !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches));

	const handleReset = () => batch(() => {
		setState({ error: null, stopped: false });
		props.onReset?.();
		setRevision(value => value + 1);
	});

	const handleStop = () => batch(() => {
		handleReset();
		handlePlayState(false);
		setState("stopped", true);
	});

	// Construct once under this owner; moving the stage never disposes its renderer.
	const stage = (
		<div class={styles.stage}>
			<figure class={styles.figure}>
				<Canvas
					{...rest}
					class={classnames(styles.canvas, props.class)}
					data-paused={setAttribute(isPaused())}
					loop={state.loop}
					ondblclick={handleTogglePlay}
					onError={reportError}
					onIntersect={entry => {
						handleIntersect(entry);
						props.onIntersect?.(entry);
					}}
					onResize={handleResize}
					pixelRatio={pixelRatio()}
					ref={canvas => {
						setCanvasRef(canvas);
						props.ref?.(canvas);
					}}
					resizeToContainer={!state.fullscreen}
					step={state.step}
					{...definition()}
				/>
				<Show when={state.error}>
					<div class={styles.error} role="alert">
						<p>Sketch failed: {state.error?.message}</p>
						<Button appearance="outline" onClick={handleReset}>Retry sketch</Button>
					</div>
				</Show>
			</figure>
			<Show when={!props.hideControls}>
				<SketchControls onReset={handleReset} onStop={handleStop} />
			</Show>
		</div>
	);

	createEffect(() => {
		const host = state.fullscreen ? fullscreenHost : inlineHost;

		if (stage instanceof HTMLElement && stage.parentNode !== host) {
			host.appendChild(stage);
		}
	});

	onCleanup(() => setCanvasRef(null));

	return (
		<article class={styles.root}>
			<div class={styles.host} ref={inlineHost}>{stage}</div>
			<ModalFullscreen aria-label="Fullscreen sketch" onClose={() => setFullscreen(false)} open={state.fullscreen}>
				<div class={styles.host} ref={fullscreenHost} />
			</ModalFullscreen>
		</article>
	);
}
