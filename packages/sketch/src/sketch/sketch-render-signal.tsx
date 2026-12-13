import { createMemo, createSignal } from "solid-js";

import type { SketchConstructor } from "./sketch.types";

export function createRenderSignal(sketch: SketchConstructor) {
	const createSketch = sketch();

	const [ revision, setRevision ] = createSignal(0);

	const getSketch = createMemo(() => {
		revision();

		return () => createSketch();
	});

	const resetSketch = () => {
		setRevision(value => value + 1);
	};

	return {
		getSketch,
		resetSketch
	};
}
