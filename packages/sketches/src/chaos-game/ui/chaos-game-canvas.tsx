import { Canvas } from "sketch";
import { createMemo, createSignal } from "solid-js";

import { DEFAULT_MODEL } from "../consts";
import { createChaosGame } from "../renderer";

import type { ChaosGameCanvasProps } from "../types";

/** An embedded sketch that runs to its point limit whenever its options or size change. */
export function ChaosGameCanvas(props: ChaosGameCanvasProps) {
	const [ visible, setVisible ] = createSignal(false);
	const [ drawing, setDrawing ] = createSignal(false);
	const renderer = createMemo(() => {
		const model = {
			...DEFAULT_MODEL,
			...props.options
		};

		if (typeof globalThis.matchMedia === "function" && globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			model.speed = model.points_limit;
		}

		return createChaosGame(model, {
			centerPolygon: true,
			pause: () => setDrawing(false)
		});
	});

	return (
		<Canvas
			aria-label={props.label}
			draw={renderer().draw}
			loop={visible() && drawing()}
			onIntersect={entry => setVisible(entry.isIntersecting)}
			setup={args => {
				setDrawing(true);

				return renderer().setup?.(args);
			}}
			update={renderer().update}
		/>
	);
}
