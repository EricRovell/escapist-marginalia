import { createMemo, createSignal, untrack } from "solid-js";

import type { CanvasProps } from "../canvas";

export function createCanvasResolution(props: Pick<CanvasProps, "onResize" | "pixelRatio">) {
	const [ resolutionScale, setResolutionScale ] = createSignal(1);

	const pixelRatio = createMemo(() => {
		const ratio = props.pixelRatio ?? (globalThis.devicePixelRatio || 1);

		return (Number.isFinite(ratio) && ratio > 0 ? ratio : 1) * resolutionScale();
	});

	function handleResize(size: { height: number; width: number }) {
		// Prepare the bitmap for fullscreen before drawing to preserve accumulated pixels.
		const scale = Math.min((globalThis.innerWidth || size.width) / size.width, (globalThis.innerHeight || size.height) / size.height);
		setResolutionScale(Math.max(1, scale));
		untrack(() => props.onResize?.(size));
	}

	return {
		handleResize,
		pixelRatio
	};
}
