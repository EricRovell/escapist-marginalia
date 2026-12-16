import { createSignal, untrack } from "solid-js";

import type { CanvasControls, ConfigurableSketch, CreateSketch, SketchDefinition, SketchPlayback } from "../runtime";

export type SketchPlayer = { createSketch: CreateSketch } & ReturnType<typeof createPlayback>;

interface PlayerOptions<Params> {
	create: (params: Params, playback: SketchPlayback) => ConfigurableSketch<Params>;
	defaults: Params;
}

export function createPlayback() {
	const [ wantsToPlay, setWantsToPlay ] = createSignal(false);
	const [ visible, setVisible ] = createSignal(true);
	const [ stopped, setStopped ] = createSignal(false);
	const [ error, setError ] = createSignal<Error>();
	const [ revision, setRevision ] = createSignal(0);
	let canvas: CanvasControls | undefined;

	function playing() {
		return wantsToPlay() && visible() && !stopped() && !error();
	}

	function isPaused() {
		return !playing();
	}

	function pause() {
		return setWantsToPlay(false);
	}

	function play() {
		setStopped(false);
		setWantsToPlay(true);
	}

	function toggle() {
		if (wantsToPlay()) {
			return pause();
		}

		play();

		return undefined;
	}

	function invalidate() {
		canvas?.invalidate();
	}

	function restart() {
		setError(undefined);
		setStopped(false);
		setRevision(value => value + 1);
	}

	function stop() {
		restart();
		pause();
		setStopped(true);
	}

	function step() {
		if (!playing() && !error()) {
			setStopped(false);
			canvas?.step();
		}
	}

	function fail(reason: Error) {
		pause();
		setError(reason);
	}

	function connect(controls: CanvasControls | undefined) {
		canvas = controls;
	}

	function instantiate(factory: CreateSketch) {
		revision();

		return untrack(() => factory({
			isPaused,
			pause
		}));
	}

	return {
		error,
		invalidate,
		isPaused,
		pause,
		play,
		playing,
		restart,
		step,
		stop,
		stopped,
		toggle,
		view: {
			connect,
			fail,
			instantiate,
			setVisible
		}
	};
}

export function createSketchPlayer<Params extends object>({ create, defaults }: PlayerOptions<Params>) {
	const playback = createPlayback();
	const [ params, setParams ] = createSignal<Params>(() => structuredClone(defaults));
	let apply: ConfigurableSketch<Params>["configure"];

	function createSketch(controls: SketchPlayback): SketchDefinition {
		const model = structuredClone(params());
		const { configure, dispose: disposeRenderer, ...renderer } = create(model, controls);

		function applyChanges(changes: Partial<Params>) {
			Object.assign(model, changes);

			return configure?.(changes) ?? "restart";
		}

		function dispose() {
			if (apply === applyChanges) {
				apply = undefined;
			}

			disposeRenderer?.();
		}

		apply = applyChanges;

		return {
			...renderer,
			dispose
		};
	}

	function configure(changes: Partial<Params>) {
		try {
			const action = apply?.(structuredClone(changes));
			setParams(current => ({
				...current,
				...changes
			}));

			if (action === "restart") {
				playback.restart();
			} else if (action === "repaint") {
				playback.invalidate();
			}
		} catch (error) {
			playback.view.fail(error instanceof Error ? error : new Error(String(error)));
		}
	}

	function restoreDefaults() {
		setParams(() => structuredClone(defaults));
		playback.restart();
	}

	return {
		...playback,
		configure,
		createSketch,
		get params() {
			return params();
		},
		restoreDefaults
	};
}
