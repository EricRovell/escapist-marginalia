import { createEffect, createSignal, createStore, merge, omit, onCleanup, untrack } from "solid-js";

import type { JSX } from "@solidjs/web";

import { useIntersectionObserver, useResizeObserver } from "./canvas.hooks";
import { createRenderService } from "./canvas.service";

import type { SketchDefinition } from "./canvas.types";

import styles from "./canvas.module.css";

export interface CanvasProps extends Omit<JSX.CanvasHTMLAttributes<HTMLCanvasElement>, "onError" | "onResize">, SketchDefinition {
	autoclear?: boolean;
	/**
	 * Target playback frames per second; omit to follow the display refresh rate.
	*/
	fps?: number;
	height?: number;
	loop?: boolean;
	onError?: (error: Error) => void;
	onIntersect?: (entry: IntersectionObserverEntry) => void;
	onResize?: (size: { height: number; width: number }) => void;
	pixelRatio?: number;
	ref?: (ref: HTMLCanvasElement) => void;
	/**
	 * Freeze drawing dimensions while CSS scales the existing bitmap.
	*/
	resizeToContainer?: boolean;
	/**
	 * Increment to request one fixed-duration frame while paused.
	*/
	step?: number;
	width?: number;
}

export function Canvas(allProps: CanvasProps) {
	const props = merge({
		pixelRatio: globalThis.devicePixelRatio || 1,
		resizeToContainer: true
	}, allProps);

	const rest = omit(props, "autoclear", "fps", "draw", "gestures", "setup", "resize", "dispose", "class", "children", "loop", "onResize", "tabindex",
		"onIntersect", "onError", "height", "width", "pixelRatio", "ref", "style", "resizeToContainer", "step");

	const [ ref, setRef ] = createSignal<HTMLCanvasElement>();
	const [ size, setSize ] = createStore({
		height: 0,
		width: 0
	});

	const service = createRenderService(error => {
		if (props.onError) {
			props.onError(error);
		} else {
			console.error(error);
		}
	});

	const pixelRatio = () => Number.isFinite(props.pixelRatio) && props.pixelRatio > 0 ? props.pixelRatio : 1;

	createEffect(() => ({
		autoclear: Boolean(props.autoclear),
		element: ref()
	}), ({ autoclear, element }) => {
		const context = element?.getContext("2d");

		if (context) {
			service.updateParams({
				autoclear,
				context
			});
		}
	});

	createEffect(() => Boolean(props.loop), service.setLoop);

	createEffect(() => ({
		fps: props.fps,
		height: size.height,
		pixelRatio: pixelRatio(),
		width: size.width
	}), service.updateParams);

	createEffect(() => ({
		height: size.height,
		onResize: props.onResize,
		width: size.width
	}), ({ height, onResize, width }) => {
		if (height > 0 && width > 0) {
			onResize?.({
				height,
				width
			});
		}
	});

	createEffect(() => ({
		dispose: props.dispose,
		draw: props.draw,
		gestures: props.gestures,
		resize: props.resize,
		setup: props.setup
	}), service.register);

	createEffect(() => props.step, (step, previous) => {
		if (step !== undefined && step !== previous) {
			service.step();
		}
	}, { defer: true });

	const needsInitialSize = () => size.width === 0 || size.height === 0;

	useResizeObserver(() => props.resizeToContainer || needsInitialSize() ? ref() : undefined, size => {
		if (props.resizeToContainer || needsInitialSize()) {
			setSize(() => size);
		}
	});

	useIntersectionObserver(ref, entry => props.onIntersect?.(entry), { threshold: 0.65 });

	onCleanup(() => service.unregister());

	const getStyle = (): JSX.CSSProperties | string => {
		const dimensions: Record<string, string> = {};

		if (props.width !== undefined) {
			dimensions["--canvas-width"] = props.width + "px";
		}

		if (props.height !== undefined) {
			dimensions["--canvas-height"] = props.height + "px";
		}

		if (typeof props.style === "string") {
			return [ props.style, ...Object.entries(dimensions).map(([ key, value ]) => key + ": " + value) ].join(";");
		}

		return {
			...props.style,
			...dimensions
		};
	};

	return (
		<canvas
			class={[ styles.canvas, props.class ]}
			data-gestures={props.gestures?.drag || props.gestures?.pan ? "drag" : props.gestures?.zoom ? "zoom" : undefined}
			height={Math.round(size.height * pixelRatio())}
			ref={element => {
				setRef(element);
				untrack(() => props.ref?.(element));
			}}
			style={getStyle()}
			tabindex={props.tabindex ?? (props.gestures ? 0 : undefined)}
			width={Math.round(size.width * pixelRatio())}
			{...rest}
		/>
	);
}
