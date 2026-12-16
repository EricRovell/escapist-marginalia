// @vitest-environment jsdom

import { createRoot, createSignal, flush } from "solid-js";
import { afterEach, expect, test, vi } from "vitest";

import { createSketchPlayer } from "../solid";
import { createSketchState } from "./sketch-state";

import type { SketchProps } from "./sketch-types";

let dispose: undefined | VoidFunction;

function mountState(props: SketchProps) {
	const state = createRoot(cleanup => {
		dispose = cleanup;

		return createSketchState(props);
	});
	flush();

	return state;
}

afterEach(() => {
	dispose?.();
	dispose = undefined;
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

test("respects reduced motion until loop is explicitly enabled and forwards reset and stop", () => {
	vi.stubGlobal("matchMedia", () => ({ matches: true }));
	const [ loop, setLoop ] = createSignal<boolean>();
	const createSketch = vi.fn(() => ({}));
	const onReset = vi.fn();
	const state = mountState({
		createSketch,
		get loop() {
			return loop();
		},
		onReset
	});
	expect(state.player().isPaused()).toBe(true);
	setLoop(true);
	flush();
	expect(state.player().playing()).toBe(true);
	expect(createSketch).toHaveBeenCalledOnce();

	state.reset();
	flush();
	expect(state.player().playing()).toBe(true);
	expect(onReset).toHaveBeenCalledOnce();
	state.stop();
	flush();
	expect(state.player().stopped()).toBe(true);
	expect(state.player().isPaused()).toBe(true);
	expect(onReset).toHaveBeenCalledTimes(2);
	expect(createSketch).toHaveBeenCalledTimes(3);
});

test("combines tab visibility and fullscreen without losing the supplied player's pause intent", () => {
	const visibility = vi.spyOn(document, "visibilityState", "get").mockReturnValue("visible");

	function setVisibility(value: DocumentVisibilityState) {
		visibility.mockReturnValue(value);
		document.dispatchEvent(new Event("visibilitychange"));
		flush();
	}

	const player = createSketchPlayer({
		create: () => ({}),
		defaults: {}
	});
	const onIntersect = vi.fn();
	const state = mountState({
		loop: true,
		onIntersect,
		player
	});
	const entry = { isIntersecting: false } as IntersectionObserverEntry;
	state.handleIntersect(entry);
	flush();
	expect(onIntersect).toHaveBeenCalledExactlyOnceWith(entry);
	expect(player.isPaused()).toBe(true);
	state.toggleFullscreen();
	flush();
	expect(player.playing()).toBe(true);

	setVisibility("hidden");
	expect(player.isPaused()).toBe(true);
	setVisibility("visible");
	expect(player.playing()).toBe(true);

	setVisibility("hidden");
	player.pause();
	setVisibility("visible");
	expect(player.isPaused()).toBe(true);
});

test("scales the bitmap to fit fullscreen without replacing the renderer", () => {
	vi.stubGlobal("innerWidth", 900);
	vi.stubGlobal("innerHeight", 600);
	const onResize = vi.fn();
	const state = mountState({
		createSketch: () => ({}),
		loop: false,
		onResize,
		pixelRatio: 2
	});
	const definition = state.definition();
	const size = {
		height: 200,
		width: 400
	};
	state.handleResize(size);
	flush();
	expect(onResize).toHaveBeenCalledExactlyOnceWith(size);
	expect(state.pixelRatio()).toBe(4.5);
	state.handleResize({
		height: 800,
		width: 1600
	});
	flush();
	expect(state.pixelRatio()).toBe(2);
	expect(state.definition()).toBe(definition);
});

test("uses the device pixel ratio until a sketch provides an override", () => {
	vi.stubGlobal("devicePixelRatio", 2);
	const [ ratio, setRatio ] = createSignal<number>();
	const state = mountState({
		createSketch: () => ({}),
		loop: false,
		get pixelRatio() {
			return ratio();
		}
	});

	expect(state.pixelRatio()).toBe(2);
	setRatio(3);
	flush();
	expect(state.pixelRatio()).toBe(3);
	setRatio(0);
	flush();
	expect(state.pixelRatio()).toBe(1);
});
