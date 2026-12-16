import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createPlayer } from "./player";

import type { CanvasRender, Renderer } from "./types";

describe("sketch runtime player", () => {
	let frames: Map<number, FrameRequestCallback>;
	let nextFrame: number;

	beforeEach(() => {
		frames = new Map();
		nextFrame = 0;
		vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
			const id = nextFrame++;
			frames.set(id, callback);

			return id;
		});
		vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
	});

	afterEach(() => vi.unstubAllGlobals());

	function flushFrame(timestamp = 0) {
		const pending = [ ...frames.values() ];
		frames.clear();

		for (const callback of pending) {
			callback(timestamp);
		}
	}

	function createFixture(loop = false) {
		const context = {
			clearRect: vi.fn(),
			restore: vi.fn(),
			save: vi.fn(),
			setTransform: vi.fn()
		};
		const player = createPlayer();
		player.updateParams({
			autoclear: true,
			context: context as unknown as CanvasRenderingContext2D,
			height: 200,
			loop,
			pixelRatio: 2,
			width: 400
		});

		return {
			context,
			player
		};
	}

	it("runs setup once and draws in logical pixels", () => {
		const { player } = createFixture();
		const setup = vi.fn();
		const draw = vi.fn();
		player.register({
			draw,
			setup
		});
		flushFrame();
		expect(setup).toHaveBeenCalledOnce();
		expect(draw).toHaveBeenCalledWith(expect.objectContaining({
			height: 200,
			width: 400
		}));
		expect(frames.size).toBe(0);
	});

	it("keeps a single pending frame and cancels frame zero", () => {
		const { player } = createFixture(true);
		player.register({ draw: vi.fn() });
		expect(frames.size).toBe(1);
		flushFrame();
		expect(frames.size).toBe(1);
		player.unregister();
		expect(frames.size).toBe(0);
	});

	it("restores the pixel transform before setup when resetting", () => {
		const { context, player } = createFixture();
		const setup = vi.fn();
		player.register({ setup });
		flushFrame();
		context.setTransform.mockClear();
		player.register({ setup });
		flushFrame();
		expect(context.setTransform).toHaveBeenLastCalledWith(2, 0, 0, 2, 0, 0);
		expect(context.setTransform.mock.invocationCallOrder.at(-1)).toBeLessThan(setup.mock.invocationCallOrder.at(-1) ?? 0);
	});

	it("removes old renderers when replacing an animated sketch with a static one", () => {
		const { player } = createFixture(true);
		const draw = vi.fn();
		const oldSetup = vi.fn();
		player.register({
			draw,
			setup: oldSetup
		});
		flushFrame();
		player.register({ setup: vi.fn() });
		flushFrame();
		expect(draw).toHaveBeenCalledOnce();
		expect(oldSetup).toHaveBeenCalledOnce();
		expect(frames.size).toBe(0);
	});

	it("passes new dimensions after resizing", () => {
		const { player } = createFixture();
		const draw = vi.fn();
		const setup = vi.fn();
		player.register({
			draw,
			setup
		});
		flushFrame();
		player.updateParams({
			height: 300,
			width: 600
		} satisfies Partial<CanvasRender>);
		flushFrame();
		expect(draw).toHaveBeenLastCalledWith(expect.objectContaining({
			height: 300,
			width: 600
		}));
		expect(setup).toHaveBeenCalledTimes(2);
	});

	it("tracks active time and excludes paused wall time", () => {
		const { player } = createFixture(true);
		const draw = vi.fn<Renderer>();
		player.register({ draw });
		flushFrame(100);
		flushFrame(116);
		expect(draw.mock.calls[0][0]).toMatchObject({
			deltaTime: 0,
			elapsedTime: 0,
			frame: 0
		});
		expect(draw.mock.calls[1][0]).toMatchObject({
			deltaTime: 16,
			elapsedTime: 16,
			frame: 1
		});
		player.updateParams({ loop: false });
		expect(frames.size).toBe(0);
		player.updateParams({ loop: true });
		flushFrame(5000);
		expect(draw.mock.calls[2][0]).toMatchObject({
			deltaTime: 0,
			elapsedTime: 16,
			frame: 2
		});
		flushFrame(5500);
		expect(draw.mock.calls[3][0]).toMatchObject({
			deltaTime: 100,
			elapsedTime: 116
		});
	});

	it("advances exactly one fixed frame per step without starting a loop", () => {
		const { player } = createFixture();
		const draw = vi.fn<Renderer>();
		player.register({ draw });
		flushFrame();
		player.step();
		flushFrame(1000);
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0].deltaTime).toBeCloseTo(1000 / 60);
		expect(draw.mock.calls[1][0].elapsedTime).toBeCloseTo(1000 / 60);
		expect(draw.mock.calls[1][0].frame).toBe(1);
		expect(frames.size).toBe(0);
	});

	it("finishes queued manual steps when play is pressed before the next paint", () => {
		const { player } = createFixture();
		const update = vi.fn();
		player.register({ update });
		flushFrame();
		player.step();
		player.step();
		player.updateParams({ loop: true });
		flushFrame(500);
		flushFrame(510);
		player.updateParams({ loop: false });
		expect(frames.size).toBe(0);
		expect(update).toHaveBeenCalledTimes(2);
		expect(update).toHaveBeenLastCalledWith(expect.objectContaining({
			deltaTime: 1000 / 60,
			elapsedTime: 2 * (1000 / 60)
		}));
	});

	it("coalesces paused repaints without stepping and advances before drawing a manual step", () => {
		const { player } = createFixture();
		const calls: string[] = [];
		const draw = vi.fn<Renderer>(() => { calls.push("draw"); });
		const update = vi.fn(() => { calls.push("update"); });
		player.register({
			draw,
			update
		});
		flushFrame();
		player.invalidate();
		player.invalidate();
		expect(frames.size).toBe(1);
		flushFrame(500);
		expect(calls).toStrictEqual([ "draw", "draw" ]);
		expect(frames.size).toBe(0);
		player.step();
		flushFrame(1000);
		expect(calls).toStrictEqual([ "draw", "draw", "update", "draw" ]);
		expect(update).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ deltaTime: 1000 / 60 }));
		player.invalidate();
		flushFrame(1500);
		expect(draw.mock.calls.at(-1)?.[0].elapsedTime).toBeCloseTo(1000 / 60);
	});

	it("keeps playback paced and only paints on setup, resize and restart", () => {
		const { player } = createFixture(true);
		const update = vi.fn();
		const draw = vi.fn();
		player.updateParams({ fps: 10 });
		player.register({
			draw,
			update
		});
		flushFrame();
		player.invalidate();
		flushFrame(20);
		expect(draw).toHaveBeenCalledOnce();
		expect(update).not.toHaveBeenCalled();
		flushFrame(100);
		expect(update).toHaveBeenCalledOnce();
		player.updateParams({ width: 300 });
		flushFrame(120);
		player.register({
			draw,
			update
		});
		flushFrame(140);
		expect(draw).toHaveBeenCalledTimes(4);
		expect(update).toHaveBeenCalledOnce();
	});

	it("cleans setup resources before resize, reset, and unmount", () => {
		const { player } = createFixture();
		const cleanup = vi.fn();
		const dispose = vi.fn();
		const setup = vi.fn(() => cleanup);
		player.register({
			dispose,
			setup
		});
		flushFrame();
		player.updateParams({ width: 600 });
		flushFrame();
		expect(cleanup).toHaveBeenCalledOnce();
		expect(dispose).not.toHaveBeenCalled();
		player.register({
			dispose,
			setup
		});
		flushFrame();
		expect(cleanup).toHaveBeenCalledTimes(2);
		expect(dispose).toHaveBeenCalledOnce();
		player.unregister();
		player.unregister();
		expect(cleanup).toHaveBeenCalledTimes(3);
		expect(dispose).toHaveBeenCalledTimes(2);
	});

	it("uses resize without repeating setup or disposing resources", () => {
		const { player } = createFixture();
		const cleanup = vi.fn();
		const setup = vi.fn(() => cleanup);
		const resize = vi.fn<Renderer>();
		player.register({
			resize,
			setup
		});
		flushFrame();
		player.updateParams({ width: 600 });
		flushFrame();
		expect(setup).toHaveBeenCalledOnce();
		expect(cleanup).not.toHaveBeenCalled();
		expect(resize).toHaveBeenCalledWith(expect.objectContaining({ width: 600 }));
	});

	it("reports renderer errors, stops scheduling, and recovers after reset", () => {
		const onError = vi.fn();
		const player = createPlayer({ onError });
		const { context } = createFixture();
		player.updateParams({
			context: context as unknown as CanvasRenderingContext2D,
			height: 200,
			width: 400
		});
		player.updateParams({ loop: true });
		const error = new Error("Drawing failed");
		const cleanup = vi.fn();
		const dispose = vi.fn();
		player.register({
			dispose,
			draw: () => { throw error; },
			setup: () => cleanup
		});
		flushFrame();
		expect(onError).toHaveBeenCalledWith(error);
		expect(cleanup).toHaveBeenCalledOnce();
		expect(dispose).toHaveBeenCalledOnce();
		expect(frames.size).toBe(0);
		const draw = vi.fn();
		player.register({ draw });
		flushFrame();
		expect(draw).toHaveBeenCalledOnce();
		player.unregister();
	});

	it.each([
		[ 12, 60 ],
		[ 24, 60 ],
		[ 30, 60 ],
		[ 45, 60 ],
		[ 30, 144 ],
		[ 59.94, 120 ],
		[ 120, 60 ]
	])("targets %s FPS on a %s Hz display without drifting", (fps, refreshRate) => {
		const { player } = createFixture(true);
		const draw = vi.fn<Renderer>();
		player.updateParams({ fps });
		player.register({ draw });
		flushFrame(0);

		for (let frame = 1; frame <= refreshRate * 2; frame++) {
			flushFrame(frame * 1000 / refreshRate);
		}

		const expected = Math.min(fps, refreshRate) * 2;
		expect(Math.abs(draw.mock.calls.length - 1 - expected)).toBeLessThanOrEqual(1);
		expect(draw.mock.calls.at(-1)?.[0].frame).toBe(draw.mock.calls.length - 1);
		expect(frames.size).toBe(1);
	});

	it("skips clearing and drawing between capped frames while preserving actual timing", () => {
		const { context, player } = createFixture(true);
		const draw = vi.fn<Renderer>();
		player.updateParams({ fps: 20 });
		player.register({ draw });
		flushFrame(0);
		flushFrame(16);
		flushFrame(32);
		expect(draw).toHaveBeenCalledOnce();
		expect(context.clearRect).toHaveBeenCalledOnce();
		flushFrame(50);
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0]).toMatchObject({
			deltaTime: 50,
			elapsedTime: 50,
			frame: 1
		});
		expect(context.clearRect).toHaveBeenCalledTimes(2);
	});

	it("drops missed frames after a stall without drawing a catch-up burst", () => {
		const { player } = createFixture(true);
		const draw = vi.fn<Renderer>();
		player.updateParams({ fps: 20 });
		player.register({ draw });
		flushFrame(0);
		flushFrame(1000);
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0].deltaTime).toBe(100);
		flushFrame(1001);
		flushFrame(1040);
		expect(draw).toHaveBeenCalledTimes(2);
		flushFrame(1050);
		expect(draw).toHaveBeenCalledTimes(3);
		expect(draw.mock.calls[2][0].deltaTime).toBe(50);
	});

	it.each([ 0, -10, NaN, Infinity ])("ignores an invalid FPS value of %s", fps => {
		const { player } = createFixture(true);
		const draw = vi.fn();
		player.updateParams({ fps });
		player.register({ draw });
		flushFrame(0);
		flushFrame(16);
		flushFrame(32);
		expect(draw).toHaveBeenCalledTimes(3);
	});

	it("changes and removes the cap without resetting the renderer or its clock", () => {
		const { player } = createFixture(true);
		const draw = vi.fn<Renderer>();
		const setup = vi.fn();
		player.updateParams({ fps: 10 });
		player.register({
			draw,
			setup
		});
		flushFrame(0);
		flushFrame(50);
		expect(draw).toHaveBeenCalledOnce();
		player.updateParams({ fps: 20 });
		flushFrame(60);
		expect(draw.mock.calls[1][0]).toMatchObject({
			deltaTime: 60,
			elapsedTime: 60,
			frame: 1
		});
		flushFrame(100);
		expect(draw).toHaveBeenCalledTimes(2);
		flushFrame(110);
		expect(draw).toHaveBeenCalledTimes(3);
		player.updateParams({ fps: undefined });
		flushFrame(120);
		flushFrame(130);
		expect(draw).toHaveBeenCalledTimes(5);
		expect(setup).toHaveBeenCalledOnce();
	});

	it("paints a resize immediately even when the next capped frame is not due", () => {
		const { player } = createFixture(true);
		const draw = vi.fn();
		const resize = vi.fn();
		player.updateParams({ fps: 1 });
		player.register({
			draw,
			resize
		});
		flushFrame(0);
		player.updateParams({ width: 600 });
		flushFrame(16);
		expect(resize).toHaveBeenCalledOnce();
		expect(draw).toHaveBeenCalledTimes(2);
	});

	it("keeps manual stepping independent of the cap and does not repaint a paused FPS change", () => {
		const { player } = createFixture();
		const draw = vi.fn<Renderer>();
		player.register({ draw });
		flushFrame(0);
		player.updateParams({ fps: 1 });
		expect(frames.size).toBe(0);
		player.step();
		flushFrame(16);
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0].deltaTime).toBeCloseTo(1000 / 60);
		expect(frames.size).toBe(0);
	});

	it("resumes capped playback immediately with no paused time in the clock", () => {
		const { player } = createFixture(true);
		const draw = vi.fn<Renderer>();
		player.updateParams({ fps: 1 });
		player.register({ draw });
		flushFrame(0);
		player.updateParams({ loop: false });
		player.updateParams({ loop: true });
		flushFrame(16);
		expect(draw).toHaveBeenCalledTimes(2);
		expect(draw.mock.calls[1][0]).toMatchObject({
			deltaTime: 0,
			elapsedTime: 0,
			frame: 1
		});
	});

});
