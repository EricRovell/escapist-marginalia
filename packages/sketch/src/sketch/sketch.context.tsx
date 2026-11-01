import { createContext, onCleanup, onMount, type ParentProps, untrack, useContext } from "solid-js";
import { createStore } from "solid-js/store";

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

	const [ state, setState ] = createStore<State>({ error: null, fullscreen: false, loop: false, refCanvas: null, step: 0, stopped: false });

	const refreshPlayback = () => untrack(() => {
		setState("loop", wantsToPlay && documentVisible && (visible || state.fullscreen) && !state.stopped && !state.error);
	});

	const setCanvasRef = (ref: HTMLCanvasElement | null) => setState("refCanvas", ref);

	const handlePlayState = (playing: boolean) => {
		wantsToPlay = playing;

		if (playing) {
			setState("stopped", false);
		}

		refreshPlayback();
	};

	const handleTogglePlay = () => handlePlayState(!wantsToPlay);
	const isPaused = () => !state.loop;

	const setFullscreen = (fullscreen: boolean) => {
		setState("fullscreen", fullscreen);
		refreshPlayback();
	};

	const handleFullscreen = () => setFullscreen(!state.fullscreen);

	const handleIntersect = (entry: IntersectionObserverEntry) => {
		visible = entry.isIntersecting;
		refreshPlayback();
	};

	const handleStep = () => {
		if (!state.loop && !state.error) {
			setState({ step: state.step + 1, stopped: false });
		}
	};

	const handleError = (error: Error) => {
		setState("error", error);
		handlePlayState(false);
	};

	onMount(() => {
		const onVisibility = () => {
			documentVisible = document.visibilityState !== "hidden";
			refreshPlayback();
		};

		document.addEventListener("visibilitychange", onVisibility);
		onCleanup(() => document.removeEventListener("visibilitychange", onVisibility));
		onVisibility();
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
		handleDownload, handleError, handleFullscreen, handleIntersect, handlePlayState, handleStep,
		handleTogglePlay, isPaused, setCanvasRef, setFullscreen, setState, state
	};
}

export const SketchContext = createContext<ReturnType<typeof createState>>();

export function SketchProvider(props: ParentProps) {
	return <SketchContext.Provider value={createState()}>{props.children}</SketchContext.Provider>;
}

export function useSketch() {
	const value = useContext(SketchContext);

	if (!value) {
		throw new Error("useSketch must be used within a SketchProvider");
	}

	return value;
}
