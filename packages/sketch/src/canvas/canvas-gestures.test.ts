// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createPlayer } from "../runtime";
import { bindCanvasGestures } from "./canvas-gestures";

import type { CanvasGestures, Renderer } from "../runtime";

function createFixture(gestures?: CanvasGestures) {
	const canvas = document.createElement("canvas");
	const captured = new Set<number>();
	canvas.setPointerCapture = id => captured.add(id);
	canvas.hasPointerCapture = id => captured.has(id);
	canvas.releasePointerCapture = id => captured.delete(id);
	canvas.getBoundingClientRect = () => new DOMRect(10, 20, 800, 400);
	const onError = vi.fn();
	const draw = vi.fn<Renderer>();
	const player = createPlayer({
		bindGestures: bindCanvasGestures,
		onError
	});
	player.updateParams({
		context: {
			canvas,
			clearRect: vi.fn(),
			setTransform: vi.fn()
		} as unknown as CanvasRenderingContext2D,
		height: 200,
		pixelRatio: 3,
		width: 400
	});
	player.register({
		draw,
		gestures
	});
	vi.advanceTimersToNextFrame();

	function pointer(type: string, clientX: number, clientY: number, options?: PointerEventInit) {
		canvas.dispatchEvent(new PointerEvent(type, {
			clientX,
			clientY,
			pointerId: 1,
			...options
		}));
	}

	function key(key: string, options?: KeyboardEventInit) {
		return canvas.dispatchEvent(new KeyboardEvent("keydown", {
			cancelable: true,
			key,
			...options
		}));
	}

	return {
		canvas,
		draw,
		key,
		onError,
		player,
		pointer
	};
}

describe("canvas gestures", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("leaves unhandled wheel, context menu and keyboard events alone", () => {
		const { canvas, key } = createFixture({ drag: vi.fn() });
		expect(canvas.dispatchEvent(new WheelEvent("wheel", { cancelable: true }))).toBe(true);
		expect(canvas.dispatchEvent(new MouseEvent("contextmenu", { cancelable: true }))).toBe(true);
		expect(key("+")).toBe(true);
		expect(key("Home")).toBe(true);
		expect(key(" ")).toBe(true);
		expect(key("ArrowUp", { ctrlKey: true })).toBe(true);
	});

	it("presses on first contact, even without movement, and redraws while paused", () => {
		const press = vi.fn();
		const { canvas, draw, key, player, pointer } = createFixture({ press });
		canvas.style.objectFit = "contain";
		canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 800);
		pointer("pointerdown", 120, 240, { pointerType: "touch" });
		pointer("pointerup", 120, 240, { pointerType: "touch" });
		expect(press).toHaveBeenCalledExactlyOnceWith({
			height: 200,
			width: 400,
			x: 60,
			y: 20
		});
		vi.advanceTimersToNextFrame();
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0].deltaTime).toBe(0);

		expect(key(" ")).toBe(false);
		expect(key("Enter")).toBe(false);
		expect(press).toHaveBeenLastCalledWith(expect.objectContaining({
			x: 200,
			y: 100
		}));
		player.unregister();
		pointer("pointerdown", 70, 60);
		expect(press).toHaveBeenCalledTimes(3);
	});

	it("combines a press with dragging and skips pan and secondary pinch contacts", () => {
		const press = vi.fn();
		const drag = vi.fn();
		const { pointer } = createFixture({
			drag,
			pan: vi.fn(),
			press,
			zoom: vi.fn()
		});
		pointer("pointerdown", 50, 80, { button: 2 });
		pointer("pointerup", 50, 80);
		pointer("pointerdown", 50, 80, { shiftKey: true });
		pointer("pointerup", 50, 80);
		expect(press).not.toHaveBeenCalled();

		pointer("pointerdown", 50, 80, { pointerType: "touch" });
		pointer("pointermove", 90, 60, { pointerType: "touch" });
		pointer("pointerdown", 120, 90, {
			pointerId: 2,
			pointerType: "touch"
		});
		expect(press).toHaveBeenCalledOnce();
		expect(drag).toHaveBeenCalledOnce();
	});

	it("maps scaled pointer positions to logical pixels and combines paused redraws", () => {
		const drag = vi.fn();
		const pan = vi.fn();
		const { draw, pointer } = createFixture({
			drag,
			pan
		});
		pointer("pointerdown", 50, 80);
		pointer("pointermove", 90, 60);
		pointer("pointermove", 100, 100, { shiftKey: true });
		pointer("pointerup", 100, 100);
		pointer("pointermove", 180, 160);
		expect(drag).toHaveBeenCalledExactlyOnceWith({
			dx: 20,
			dy: -10,
			height: 200,
			width: 400,
			x: 40,
			y: 20
		});
		expect(pan).toHaveBeenCalledWith(expect.objectContaining({
			dx: 5,
			dy: 20
		}));
		vi.advanceTimersByTime(100);
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0]).toMatchObject({
			deltaTime: 0,
			elapsedTime: 0
		});
	});

	it("routes right drags and Shift + arrows to pan while plain arrows drag", () => {
		const drag = vi.fn();
		const pan = vi.fn();
		const { key, pointer } = createFixture({
			drag,
			pan
		});
		pointer("pointerdown", 50, 80, { button: 2 });
		pointer("pointermove", 90, 60, { buttons: 2 });
		pointer("pointerup", 90, 60);
		key("ArrowRight", { shiftKey: true });
		key("ArrowUp");
		expect(pan).toHaveBeenCalledTimes(2);
		expect(drag).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ dy: -200 / 32 }));
	});

	it("anchors wheel zoom to the displayed bitmap when fullscreen adds letterboxing", () => {
		const zoom = vi.fn();
		const { canvas } = createFixture({ zoom });
		canvas.style.objectFit = "contain";
		canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 800);
		const wheel = new WheelEvent("wheel", {
			cancelable: true,
			clientX: 120,
			clientY: 240,
			deltaY: -100
		});
		canvas.dispatchEvent(wheel);
		expect(wheel.defaultPrevented).toBe(true);
		expect(zoom).toHaveBeenCalledWith(expect.objectContaining({
			factor: Math.exp(0.1),
			x: 60,
			y: 20
		}));
	});

	it("uses the resized dimensions once and respects the playback frame cap", () => {
		const drag = vi.fn();
		const { draw, key, player } = createFixture({ drag });
		player.updateParams({
			fps: 10,
			width: 600
		});
		player.updateParams({ loop: true });
		vi.advanceTimersToNextFrame();
		draw.mockClear();
		key("ArrowRight");
		expect(drag).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
			width: 600,
			x: 300
		}));
		vi.advanceTimersByTime(80);
		expect(draw).not.toHaveBeenCalled();
		vi.advanceTimersByTime(40);
		expect(draw).toHaveBeenCalledOnce();
		player.unregister();
	});

	it("pinches around the midpoint and resumes dragging when a touch is cancelled", () => {
		const drag = vi.fn();
		const zoom = vi.fn();
		const { pointer } = createFixture({
			drag,
			zoom
		});
		const second = {
			pointerId: 2,
			pointerType: "touch"
		};
		pointer("pointerdown", 10, 60, { pointerType: "touch" });
		pointer("pointerdown", 110, 60, second);
		pointer("pointermove", 210, 60, second);
		expect(zoom).toHaveBeenCalledWith(expect.objectContaining({
			factor: 2,
			x: 50,
			y: 20
		}));
		expect(drag).not.toHaveBeenCalled();
		pointer("pointercancel", 210, 60, second);
		pointer("pointermove", 30, 60);
		pointer("lostpointercapture", 30, 60);
		pointer("pointermove", 60, 60);
		expect(drag).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ dx: 10 }));
	});

	it("supports a pan-only sketch and releases active gestures on reset and teardown", () => {
		const pan = vi.fn();
		const reset = vi.fn();
		const zoom = vi.fn();
		const { canvas, key, player, pointer } = createFixture({ pan });
		pointer("pointerdown", 50, 80);
		pointer("pointermove", 90, 60);
		expect(pan).toHaveBeenCalledOnce();
		expect(canvas.hasPointerCapture(1)).toBe(true);
		player.register({ gestures: {
			reset,
			zoom
		} });
		vi.advanceTimersToNextFrame();
		expect(canvas.hasPointerCapture(1)).toBe(false);
		expect(key("ArrowLeft")).toBe(true);
		expect(key("+")).toBe(false);
		expect(zoom).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ factor: 1.1 }));
		expect(key("Home")).toBe(false);
		expect(reset).toHaveBeenCalledOnce();
		player.unregister();
		expect(key("+")).toBe(true);
	});

	it("routes gesture errors through the renderer's error handling", () => {
		const error = new Error("Cannot zoom");
		const { key, onError } = createFixture({ zoom: () => { throw error; } });
		key("-");
		expect(onError).toHaveBeenCalledWith(error);
		expect(key("-")).toBe(true);
	});
});
