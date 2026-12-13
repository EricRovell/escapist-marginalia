import { createContext, createEffect, createStore, type ParentProps, untrack, useContext } from "solid-js";

interface State {
	error: Error | null;
	fullscreen: boolean;
	loop: boolean;
	refCanvas: HTMLCanvasElement | null;
	step: number;
	stopped: boolean;
}

function createState() {
	let wantsToPlay = true;
	let visible = true;
	let documentVisible = typeof document === "undefined" || document.visibilityState !== "hidden";

	const [ state, setState ] = createStore<State>({
		error: null,
		fullscreen: false,
		loop: false,
		refCanvas: null,
		step: 0,
		stopped: false
	});

	const refreshPlayback = () => untrack(() => {
		setState(draft => {
			draft.loop = wantsToPlay && documentVisible && (visible || state.fullscreen) && !state.stopped && !state.error;
		});
	});

	const setCanvasRef = (ref: HTMLCanvasElement | null) => setState(draft => {
		draft.refCanvas = ref;
	});

	const handlePlayState = (playing: boolean) => {
		wantsToPlay = playing;

		if (playing) {
			setState(draft => {
				draft.stopped = false;
			});
		}

		refreshPlayback();
	};

	const handleTogglePlay = () => handlePlayState(!wantsToPlay);

	const isPaused = () => !state.loop;

	const setFullscreen = (fullscreen: boolean) => {
		setState(draft => {
			draft.fullscreen = fullscreen;
		});
		refreshPlayback();
	};

	const handleFullscreen = () => setFullscreen(!state.fullscreen);

	const handleIntersect = (entry: IntersectionObserverEntry) => {
		visible = entry.isIntersecting;
		refreshPlayback();
	};

	const handleStep = () => {
		if (!state.loop && !state.error) {
			setState(draft => {
				draft.step++;
				draft.stopped = false;
			});
		}
	};

	const handleError = (error: Error) => {
		setState(draft => {
			draft.error = error;
		});
		handlePlayState(false);
	};

	createEffect(() => undefined, () => {
		const onVisibility = () => {
			documentVisible = document.visibilityState !== "hidden";
			refreshPlayback();
		};

		document.addEventListener("visibilitychange", onVisibility);
		onVisibility();

		return () => document.removeEventListener("visibilitychange", onVisibility);
	});

	function handleDownload() {
		if (!state.refCanvas) {
			return;
		}

		const link = document.createElement("a");

		link.download = "canvas.png";
		link.href = state.refCanvas.toDataURL();
		link.click();
	}

	return {
		handleDownload,
		handleError,
		handleFullscreen,
		handleIntersect,
		handlePlayState,
		handleStep,
		handleTogglePlay,
		isPaused,
		setCanvasRef,
		setFullscreen,
		setState,
		state
	};
}

export const SketchContext = createContext<null | ReturnType<typeof createState>>(null);

export function SketchProvider(props: ParentProps) {
	const value = createState();

	return <SketchContext value={value}>{props.children}</SketchContext>;
}

export function useSketch() {
	const value = useContext(SketchContext);

	if (!value) {
		throw new Error("useSketch must be used within a SketchProvider");
	}

	return value;
}
