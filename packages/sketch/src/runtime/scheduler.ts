const STEP_DURATION = 1000 / 60;
const MAX_DELTA = 100;
const FRAME_TOLERANCE = 0.1;

function getFrameInterval(fps?: number) {
	const interval = fps !== undefined && Number.isFinite(fps) && fps > 0 ? 1000 / fps : 0;

	return Number.isFinite(interval) ? interval : 0;
}

interface TickOptions {
	advancing: boolean;
	immediate: boolean;
	loop: boolean;
}

export function createScheduler(render: FrameRequestCallback) {
	let frameId: null | number = null;
	let lastTimestamp: null | number = null;
	let nextFrameTime: null | number = null;
	let elapsedTime = 0;
	let interval = 0;

	function schedule() {
		frameId ??= requestAnimationFrame(timestamp => {
			frameId = null;
			render(timestamp);
		});
	}

	function cancel() {
		if (frameId !== null) {
			cancelAnimationFrame(frameId);
			frameId = null;
		}

		lastTimestamp = null;
		nextFrameTime = null;
	}

	function reset() {
		cancel();
		elapsedTime = 0;
	}

	function setFps(fps?: number) {
		const next = getFrameInterval(fps);

		if (interval !== next) {
			interval = next;
			nextFrameTime = null;
		}
	}

	function tick(timestamp: number, { advancing, immediate, loop }: TickOptions) {
		if (loop && interval > 0) {
			if (!immediate && nextFrameTime !== null && timestamp + FRAME_TOLERANCE < nextFrameTime) {
				return;
			}

			// Keep the cadence after late frames, without drawing catch-up bursts.
			nextFrameTime = nextFrameTime === null || immediate
				? timestamp + interval
				: timestamp + interval - (timestamp - nextFrameTime) % interval;
		} else {
			nextFrameTime = null;
		}

		let deltaTime = 0;

		if (advancing) {
			if (!loop) {
				deltaTime = STEP_DURATION;
			} else if (lastTimestamp !== null) {
				deltaTime = Math.min(Math.max(timestamp - lastTimestamp, 0), MAX_DELTA);
			}
		}

		lastTimestamp = loop ? timestamp : null;
		elapsedTime += deltaTime;

		return {
			deltaTime,
			elapsedTime
		};
	}

	return {
		cancel,
		reset,
		schedule,
		setFps,
		tick
	};
}
