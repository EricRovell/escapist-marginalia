import { createEffect, createMemo, createSignal, untrack } from "solid-js";
import { useDocumentVisibility } from "ui/primitives";

import { createCanvasResolution, createPlayback } from "../solid";

import type { SketchDefinition } from "../runtime";
import type { SketchProps } from "./sketch-types";

export function createSketchState(props: SketchProps) {
	const player = createMemo(() => props.player ?? createPlayback());
	const documentVisible = useDocumentVisibility();
	const { handleResize, pixelRatio } = createCanvasResolution(props);

	const [ fullscreen, setFullscreen ] = createSignal(false);
	const [ intersecting, setIntersecting ] = createSignal(true);

	const instance = createMemo(() => {
		const factory = props.createSketch ?? props.player.createSketch;

		try {
			return {
				definition: player().view.instantiate(factory)
			};
		} catch (error) {
			return {
				error: error instanceof Error ? error : new Error(String(error))
			};
		}
	});

	function definition(): SketchDefinition {
		// Detach a failed renderer so Canvas can release its resources before retry.
		return player().error() ? {} : instance().definition ?? {};
	}

	function handleIntersect(entry: IntersectionObserverEntry) {
		setIntersecting(entry.isIntersecting);
		props.onIntersect?.(entry);
	}

	function toggleFullscreen() {
		setFullscreen(value => !value);
	}

	function closeFullscreen() {
		setFullscreen(false);
	}

	function reset() {
		props.onReset?.();
		player().restart();
	}

	function stop() {
		props.onReset?.();
		player().stop();
	}

	createEffect(() => ({
		playback: player(),
		visible: documentVisible() && (intersecting() || fullscreen())
	}), ({ playback, visible }) => {
		playback.view.setVisible(visible);
	});

	createEffect(() => instance().error, error => {
		if (error) {
			untrack(player).view.fail(error);
		}
	});

	createEffect(() => player().error(), error => {
		if (error) {
			untrack(() => props.onError?.(error));
		}
	});

	createEffect(() => ({
		loop: props.loop,
		playback: player()
	}), ({ loop, playback }) => {
		if (loop ?? !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			playback.play();
		} else {
			playback.pause();
		}
	});

	return {
		closeFullscreen,
		definition,
		fullscreen,
		handleIntersect,
		handleResize,
		pixelRatio,
		player,
		reset,
		stop,
		toggleFullscreen
	};
}
