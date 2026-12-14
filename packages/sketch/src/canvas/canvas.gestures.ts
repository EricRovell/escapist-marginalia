import type { CanvasGestures, CanvasPosition } from "./canvas.types";

type Point = Pick<CanvasPosition, "x" | "y">;

interface BindCanvasGesturesOptions {
	canvas: HTMLCanvasElement;
	dispatch: (apply: VoidFunction) => void;
	gestures: CanvasGestures;
	height: number;
	width: number;
}

function getCanvasPosition({ canvas, height, width }: BindCanvasGesturesOptions, event: PointerEvent | WheelEvent): Point {
	const rect = canvas.getBoundingClientRect();
	const displayWidth = rect.width || width;
	const displayHeight = rect.height || height;
	let scaleX = width / displayWidth;
	let scaleY = height / displayHeight;

	// In fullscreen the bitmap is centered inside a potentially letterboxed canvas.
	if (scaleX !== scaleY && getComputedStyle(canvas).objectFit === "contain") {
		scaleX = scaleY = Math.max(scaleX, scaleY);
	}

	return {
		x: width / 2 + (event.clientX - rect.left - displayWidth / 2) * scaleX,
		y: height / 2 + (event.clientY - rect.top - displayHeight / 2) * scaleY
	};
}

function getPinch(previous: Point, next: Point, other: Point) {
	const before = Math.hypot(previous.x - other.x, previous.y - other.y);
	const after = Math.hypot(next.x - other.x, next.y - other.y);

	if (!before || !after) {
		return undefined;
	}

	return {
		factor: after / before,
		x: (next.x + other.x) / 2,
		y: (next.y + other.y) / 2
	};
}

function getMoveHandler({ drag, pan }: CanvasGestures, requestPan: boolean) {
	return requestPan ? pan ?? drag : drag ?? pan;
}

function supportsPointer({ drag, pan, press, zoom }: CanvasGestures, event: PointerEvent) {
	if (event.button === 2) {
		return Boolean(pan);
	}

	const canPinch = Boolean(zoom) && event.pointerType === "touch";

	return event.button === 0 && (Boolean(drag ?? pan ?? press) || canPinch);
}

function bindPointerGestures(options: BindCanvasGesturesOptions, signal: AbortSignal) {
	const { canvas, dispatch, gestures, height, width } = options;
	const { pan, press, zoom } = gestures;
	const pointers = new Map<number, Point>();

	function startPointer(event: PointerEvent) {
		if (!supportsPointer(gestures, event) || pointers.size >= (zoom ? 2 : 1)) {
			return;
		}

		canvas.setPointerCapture(event.pointerId);
		const position = getCanvasPosition(options, event);
		pointers.set(event.pointerId, position);

		if (press && pointers.size === 1 && event.button === 0 && !(event.shiftKey && pan)) {
			dispatch(() => press({
				...position,
				height,
				width
			}));
		}
	}

	function movePointer(event: PointerEvent) {
		const previous = pointers.get(event.pointerId);

		if (!previous) {
			return;
		}

		const next = getCanvasPosition(options, event);
		pointers.set(event.pointerId, next);

		if (zoom && pointers.size === 2) {
			const [ first, second ] = pointers.values();
			const pinch = getPinch(previous, next, first === next ? second : first);

			if (pinch) {
				dispatch(() => zoom({
					...pinch,
					height,
					width
				}));
			}

			return;
		}

		const move = getMoveHandler(gestures, event.buttons === 2 || event.shiftKey);

		if (move) {
			dispatch(() => move({
				...next,
				dx: next.x - previous.x,
				dy: next.y - previous.y,
				height,
				width
			}));
		}
	}

	function endPointer(event: PointerEvent) {
		pointers.delete(event.pointerId);
	}

	function releasePointers() {
		for (const id of pointers.keys()) {
			if (canvas.hasPointerCapture(id)) {
				canvas.releasePointerCapture(id);
			}
		}

		pointers.clear();
	}

	if (pan) {
		canvas.addEventListener("contextmenu", event => event.preventDefault(), { signal });
	}

	canvas.addEventListener("pointerdown", startPointer, { signal });
	canvas.addEventListener("pointermove", movePointer, { signal });
	canvas.addEventListener("pointerup", endPointer, { signal });
	canvas.addEventListener("pointercancel", endPointer, { signal });
	canvas.addEventListener("lostpointercapture", endPointer, { signal });

	return releasePointers;
}

function getWheelFactor(event: WheelEvent, height: number) {
	let unit = 1;

	if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
		unit = 16;
	} else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
		unit = height;
	}

	return Math.exp(-event.deltaY * unit * 0.001);
}

function bindWheelZoom(options: BindCanvasGesturesOptions, signal: AbortSignal) {
	const { canvas, dispatch, gestures, height, width } = options;
	const { zoom } = gestures;

	if (!zoom) {
		return;
	}

	canvas.addEventListener("wheel", event => {
		if (event.deltaY === 0) {
			return;
		}

		event.preventDefault();
		dispatch(() => zoom({
			...getCanvasPosition(options, event),
			factor: getWheelFactor(event, height),
			height,
			width
		}));
	}, {
		passive: false,
		signal
	});
}

function getArrowDelta(key: string, step: number) {
	return {
		dx: key === "ArrowRight" ? step : key === "ArrowLeft" ? -step : 0,
		dy: key === "ArrowDown" ? step : key === "ArrowUp" ? -step : 0
	};
}

function handleKeyDown({ dispatch, gestures, height, width }: BindCanvasGesturesOptions, event: KeyboardEvent) {
	if (event.altKey || event.ctrlKey || event.metaKey) {
		return;
	}

	const { press, reset, zoom } = gestures;
	const move = getMoveHandler(gestures, event.shiftKey);
	const { dx, dy } = getArrowDelta(event.key, Math.min(width, height) / 32);
	const center = {
		height,
		width,
		x: width / 2,
		y: height / 2
	};

	if (move && (dx || dy)) {
		dispatch(() => move({
			...center,
			dx,
			dy
		}));
	} else if (press && (event.key === "Enter" || event.key === " ")) {
		dispatch(() => press(center));
	} else if (zoom && [ "-", "+", "=" ].includes(event.key)) {
		dispatch(() => zoom({
			...center,
			factor: event.key === "-" ? 1 / 1.1 : 1.1
		}));
	} else if (reset && event.key === "Home") {
		dispatch(reset);
	} else {
		return;
	}

	event.preventDefault();
}

export function bindCanvasGestures(options: BindCanvasGesturesOptions) {
	const controller = new AbortController();
	const { signal } = controller;

	const releasePointers = bindPointerGestures(options, signal);
	bindWheelZoom(options, signal);

	options.canvas.addEventListener("keydown", event => handleKeyDown(options, event), { signal });

	return () => {
		controller.abort();
		releasePointers();
	};
}
