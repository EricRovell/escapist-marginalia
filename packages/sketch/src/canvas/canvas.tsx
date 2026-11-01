import { createEffect, createSignal, type JSX, mergeProps, on, onCleanup, splitProps } from "solid-js";
import { createStore } from "solid-js/store";
import { classnames } from "utils";

import { useIntersectionObserver, useResizeObserver } from "./canvas.hooks";
import { createRenderService } from "./canvas.service";

import type { SketchDefinition } from "./canvas.types";

import styles from "./canvas.module.css";

export interface CanvasProps extends Omit<JSX.CanvasHTMLAttributes<HTMLCanvasElement>, "onError">, SketchDefinition {
	autoclear?: boolean;
	/** Target playback frames per second; omit to follow the display refresh rate. */
	fps?: number;
	height?: number;
	loop?: boolean;
	onError?: (error: Error) => void;
	onIntersect?: (entry: IntersectionObserverEntry) => void;
	onResize?: (size: { height: number, width: number }) => void;
	pixelRatio?: number;
	ref?: (ref: HTMLCanvasElement) => void;
	/** Freeze drawing dimensions while CSS scales the existing bitmap. */
	resizeToContainer?: boolean;
	/** Increment to request one fixed-duration frame while paused. */
	step?: number;
	width?: number;
}

export function Canvas(allProps: CanvasProps) {
	const mergedProps = mergeProps({ pixelRatio: globalThis.devicePixelRatio || 1, resizeToContainer: true }, allProps);

	const [ props, rest ] = splitProps(mergedProps, [
		"autoclear", "fps", "draw", "setup", "resize", "dispose", "class", "children", "loop", "onResize",
		"onIntersect", "onError", "height", "width", "pixelRatio", "ref", "style", "resizeToContainer", "step"
	]);

	const [ ref, setRef ] = createSignal<HTMLCanvasElement>();
	const [ size, setSize ] = createStore({ height: 0, width: 0 });

	const service = createRenderService(error => {
		if (props.onError) {
			props.onError(error);
		} else {
			console.error(error);
		}
	});

	const pixelRatio = () => Number.isFinite(props.pixelRatio) && props.pixelRatio > 0 ? props.pixelRatio : 1;

	createEffect(() => {
		const context = ref()?.getContext("2d");
		if (context) {
			service.updateParams({ autoclear: Boolean(props.autoclear), context });
		}
	});

	createEffect(() => service.setLoop(Boolean(props.loop)));


	createEffect(() => service.updateParams({ fps: props.fps, height: size.height, pixelRatio: pixelRatio(), width: size.width }));
	createEffect(() => {
		if (size.height > 0 && size.width > 0) {
			props.onResize?.({ height: size.height, width: size.width });
		}
	});

	createEffect(() => service.register({ dispose: props.dispose, draw: props.draw, resize: props.resize, setup: props.setup }));

	createEffect(on(() => props.step, (step, previous) => {
		if (step !== undefined && step !== previous) {
			service.step();
		}
	}, { defer: true }));

	const needsInitialSize = () => size.width === 0 || size.height === 0;

	useResizeObserver(() => props.resizeToContainer || needsInitialSize() ? ref() : undefined, size => {
		if (props.resizeToContainer || needsInitialSize()) {
			setSize(size);
		}
	});

	useIntersectionObserver(ref, entry => props.onIntersect?.(entry), { threshold: 0.65 });

	onCleanup(() => service.unregister());

	const getStyle = (): JSX.CSSProperties | string => {
		const dimensions: JSX.CSSProperties = {};

		if (props.width !== undefined) {
			dimensions["--canvas-width"] = props.width + "px";
		}

		if (props.height !== undefined) {
			dimensions["--canvas-height"] = props.height + "px";
		}

		if (typeof props.style === "string") {
			return [ props.style, ...Object.entries(dimensions).map(([ key, value ]) => key + ": " + value) ].join(";");
		}

		return { ...props.style, ...dimensions };
	};

	return (
		<canvas
			class={classnames(styles.canvas, props.class)}
			height={Math.round(size.height * pixelRatio())}
			ref={element => {
				setRef(element);
				props.ref?.(element);
			}}
			style={getStyle()}
			width={Math.round(size.width * pixelRatio())}
			{...rest}
		/>
	);
}
