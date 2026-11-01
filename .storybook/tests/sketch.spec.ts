import { expect, test } from "@playwright/test";

import type { Page } from "@playwright/test";

const stories = [
	"sketch-playground--animated",
	"sketch-playground--accumulating-trails",
	"sketch-playground--initially-paused",
	"sketch-playground--without-controls",
	"sketch-playground--playback-checks",
	"canvas-rendering--responsive",
	"canvas-rendering--high-dpi",
	"canvas-rendering--setup-only",
	"canvas-rendering--frozen-dimensions"
];

async function openStory(page: Page, id: string) {
	await page.goto(`/iframe.html?id=${id}&viewMode=story`);
	const canvas = page.locator("canvas").first();
	await expect(canvas).toBeVisible();
	await expect(page.locator("body")).not.toHaveClass(/sb-show-errordisplay/);
	return canvas;
}

for (const story of stories) {
	test(`${story} renders pixels`, async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", error => errors.push(error.message));
		const canvas = await openStory(page, story);
		await expect.poll(() => canvas.evaluate(element => {
			if (!(element instanceof HTMLCanvasElement)) {
				return false;
			}
			const context = element.getContext("2d");
			const pixels = context?.getImageData(0, 0, element.width, element.height).data;
			return pixels?.some((value, index) => index % 4 === 3 && value > 0);
		})).toBe(true);
		if (story.endsWith("playback-checks")) {
			await expect(page.locator("#storybook-root")).toHaveAttribute("data-playback-checked", "true");
		}
		expect(errors).toEqual([]);
	});
}

test("high DPI follows container resizing in CSS pixels", async ({ page }) => {
	const canvas = await openStory(page, "canvas-rendering--high-dpi");
	await expect(canvas).toHaveAttribute("width", "1280");
	await expect(canvas).toHaveAttribute("height", "720");
	await page.getByRole("slider", { name: "Container width" }).press("Home");
	await expect(canvas).toHaveAttribute("width", "560");
	await expect(canvas).toHaveCSS("width", "280px");
});

test("a manual pause survives leaving and reentering the viewport", async ({ page }) => {
	const canvas = await openStory(page, "sketch-playground--animated");
	await page.getByRole("button", { exact: true, name: "Pause" }).click();
	await page.evaluate(() => {
		document.body.style.minHeight = "300vh";
		window.scrollTo(0, window.innerHeight * 2);
	});
	await expect(canvas).not.toBeInViewport();
	await page.evaluate(() => window.scrollTo(0, 0));
	await expect(canvas).toBeInViewport();
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
});

test("downloads the current canvas as PNG", async ({ page }) => {
	await openStory(page, "sketch-playground--animated");
	const download = page.waitForEvent("download");
	await page.getByRole("button", { name: "Download PNG" }).click();
	expect((await download).suggestedFilename()).toBe("canvas.png");
});

for (const { accumulates, radius, story } of [
	{ accumulates: false, radius: 8, story: "sketch-playground--animated" },
	{ accumulates: true, radius: 2, story: "sketch-playground--accumulating-trails" }
]) {
	test(`fullscreen honors autoclear in ${story}`, async ({ page }) => {
		const inlineCanvas = await openStory(page, story);
		const pixelRatio = await inlineCanvas.evaluate(element => element instanceof HTMLCanvasElement ? element.width / element.clientWidth : 1);
		await page.getByRole("button", { exact: true, name: "Fullscreen" }).click();
		const canvas = page.getByRole("dialog", { name: "Fullscreen sketch" }).locator("canvas");
		await expect(canvas).toBeVisible();
		const { paintedPixels, singleFrameBound } = await canvas.evaluate(async (element, { pixelRatio, radius }) => {
			if (!(element instanceof HTMLCanvasElement)) {
				throw new Error("Expected a fullscreen canvas");
			}
			for (let frame = 0; frame < 30; frame++) {
				await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
			}
			const context = element.getContext("2d");
			if (!context) {
				throw new Error("Expected a 2D canvas context");
			}
			const pixels = context.getImageData(0, 0, element.width, element.height).data;
			let paintedPixels = 0;
			for (let index = 3; index < pixels.length; index += 4) {
				if (pixels[index] > 0) {
					paintedPixels++;
				}
			}
			// Each frame has three circles. Trails exceed their padded bounding boxes.
			return { paintedPixels, singleFrameBound: 3 * (Math.ceil(2 * radius * pixelRatio) + 2) ** 2 };
		}, { pixelRatio, radius });
		if (accumulates) {
			expect(paintedPixels).toBeGreaterThan(singleFrameBound);
		} else {
			expect(paintedPixels).toBeGreaterThan(0);
			expect(paintedPixels).toBeLessThanOrEqual(singleFrameBound);
		}
	});
}

test("fullscreen preserves the same paused canvas, bitmap, and renderer", async ({ page }) => {
	const canvas = await openStory(page, "sketch-playground--accumulating-trails");
	await page.getByRole("button", { exact: true, name: "Pause" }).click();
	await page.evaluate(() => document.body.style.setProperty("--story-test", "preserved"));
	const original = await canvas.elementHandle();
	const snapshot = await canvas.evaluate(element => {
		if (!(element instanceof HTMLCanvasElement)) {
			throw new Error("Expected a canvas");
		}
		return { height: element.height, image: element.toDataURL(), width: element.width };
	});
	await page.getByRole("button", { exact: true, name: "Fullscreen" }).click();
	const dialog = page.getByRole("dialog", { name: "Fullscreen sketch" });
	const fullscreenCanvas = dialog.locator("canvas");
	await expect(fullscreenCanvas).toBeVisible();
	expect(await fullscreenCanvas.evaluate((element, original) => element === original, original)).toBe(true);
	await expect(page.locator("canvas")).toHaveCount(1);
	await expect(dialog.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
	expect(await fullscreenCanvas.evaluate(element => {
		if (!(element instanceof HTMLCanvasElement)) {
			throw new Error("Expected a canvas");
		}
		return { height: element.height, image: element.toDataURL(), width: element.width };
	})).toEqual(snapshot);
	await page.keyboard.press("Escape");
	await expect(dialog).not.toBeVisible();
	await expect(page.locator("body")).not.toHaveAttribute("data-locked");
	await expect(page.locator("body")).toHaveCSS("--story-test", "preserved");
	expect(await page.locator("canvas").evaluate((element, original) => element === original, original)).toBe(true);
	expect(await page.locator("canvas").evaluate(element => element instanceof HTMLCanvasElement ? element.toDataURL() : "")).toBe(snapshot.image);
});

test("stepping advances one frame and fullscreen does not rerun setup", async ({ page }) => {
	await openStory(page, "sketch-playground--lifecycle-and-stepping");
	await expect(page.getByLabel("Factory runs")).toHaveText("1");
	await expect(page.getByLabel("Frame", { exact: true })).toHaveText("0");
	await page.getByRole("button", { name: "Step one frame" }).click();
	await expect(page.getByLabel("Frame", { exact: true })).toHaveText("1");
	await expect(page.getByLabel("Elapsed time")).toHaveText("16.667");
	const setups = await page.getByLabel("Setup runs").textContent();
	await page.getByRole("button", { exact: true, name: "Fullscreen" }).click();
	await expect(page.getByRole("dialog")).toBeVisible();
	await page.getByRole("button", { name: "Step one frame" }).click();
	await expect(page.getByLabel("Frame", { exact: true })).toHaveText("2");
	await page.getByRole("button", { name: "Close fullscreen" }).click();
	await expect(page.getByLabel("Factory runs")).toHaveText("1");
	await expect(page.getByLabel("Setup runs")).toHaveText(setups ?? "");
	await expect(page.getByLabel("Cleanup runs")).toHaveText("0");
});

test("reset and unmount clean renderer resources exactly once", async ({ page }) => {
	await openStory(page, "sketch-playground--lifecycle-and-stepping");
	await expect(page.getByLabel("Setup runs")).toHaveText("1");
	await page.getByRole("button", { name: "Reset sketch" }).click();
	await expect(page.getByLabel("Factory runs")).toHaveText("2");
	await expect(page.getByLabel("Cleanup runs")).toHaveText("1");
	await expect(page.getByLabel("Dispose runs")).toHaveText("1");
	await page.getByRole("button", { exact: true, name: "Fullscreen" }).click();
	// A route change can unmount the owner while its modal is still open.
	await page.getByRole("button", { name: "Unmount sketch" }).evaluate(element => {
		if (element instanceof HTMLElement) {
			element.click();
		}
	});
	await expect(page.getByLabel("Cleanup runs")).toHaveText("2");
	await expect(page.getByLabel("Dispose runs")).toHaveText("2");
	await expect(page.locator("body")).not.toHaveAttribute("data-locked");
	await expect(page.locator("html")).not.toHaveAttribute("inert");
	await page.getByRole("button", { exact: true, name: "Mount sketch" }).click();
	await expect(page.getByLabel("Factory runs")).toHaveText("3");
});

test("renderer failures show a recoverable error", async ({ page }) => {
	await openStory(page, "sketch-playground--error-recovery");
	await expect(page.getByRole("alert")).toContainText("Example renderer failure");
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeDisabled();
	await page.getByRole("button", { name: "Retry sketch" }).click();
	await expect(page.getByRole("alert")).not.toBeVisible();
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeEnabled();
});

test("default autoplay respects reduced motion but can be started manually", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await openStory(page, "sketch-playground--motion-preference");
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
	await page.getByRole("button", { exact: true, name: "Play" }).click();
	await expect(page.getByRole("button", { exact: true, name: "Pause" })).toBeVisible();
});

test("model reset restores defaults and removes added keys", async ({ page }) => {
	await openStory(page, "sketch-playground--model-controls");
	await page.getByRole("button", { name: "Extend model" }).click();
	await expect(page.getByLabel("Model snapshot")).toContainText("Added while exploring");
	await page.getByRole("button", { name: "Reset model" }).click();
	await expect.poll(async () => JSON.parse(await page.getByLabel("Model snapshot").textContent() ?? "{}") as unknown).toEqual({ radius: 8, values: [ 1, 2 ] });
});

test("resize calls the resize hook without rebuilding setup resources", async ({ page }) => {
	await openStory(page, "sketch-playground--lifecycle-and-stepping");
	await expect(page.getByLabel("Setup runs")).toHaveText("1");
	await expect(page.getByLabel("Resize runs")).toHaveText("0");
	await page.setViewportSize({ height: 720, width: 1400 });
	await expect(page.getByLabel("Resize runs")).toHaveText("1");
	await expect(page.getByLabel("Setup runs")).toHaveText("1");
	await expect(page.getByLabel("Cleanup runs")).toHaveText("0");
});

test("document visibility pauses and resumes active playback", async ({ page }) => {
	await openStory(page, "sketch-playground--motion-preference");
	await expect(page.getByRole("button", { exact: true, name: "Pause" })).toBeVisible();
	await page.evaluate(() => {
		Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
		document.dispatchEvent(new Event("visibilitychange"));
	});
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
	const frame = await page.getByLabel("Frame", { exact: true }).textContent();
	await page.evaluate(async () => {
		for (let index = 0; index < 3; index++) {
			await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
		}
	});
	await expect(page.getByLabel("Frame", { exact: true })).toHaveText(frame ?? "");
	await page.evaluate(() => {
		Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
		document.dispatchEvent(new Event("visibilitychange"));
	});
	await expect(page.getByRole("button", { exact: true, name: "Pause" })).toBeVisible();
});

test("a canvas can measure and paint once before freezing its drawing dimensions", async ({ page }) => {
	const canvas = await openStory(page, "canvas-rendering--frozen-dimensions");
	await expect(canvas).toHaveAttribute("width", "640");
	await expect(canvas).toHaveAttribute("height", "360");
	await page.getByRole("slider", { name: "Container width" }).press("Home");
	await expect(canvas).toHaveCSS("width", "280px");
	await expect(canvas).toHaveAttribute("width", "640");
});

for (const deviceScaleFactor of [ 1, 2 ]) {
	test.describe(`fullscreen resolution at device ratio ${deviceScaleFactor}`, () => {
		test.use({ deviceScaleFactor });

		test("a paused drawing has enough pixels for fullscreen without rerunning setup", async ({ page }) => {
			const canvas = await openStory(page, "sketch-playground--fullscreen-resolution");
			await expect(page.getByLabel("Setup runs")).toHaveText("1");
			const original = await canvas.elementHandle();
			const before = await canvas.evaluate(element => {
				if (!(element instanceof HTMLCanvasElement)) {
					throw new Error("Expected a canvas");
				}
				return {
					height: element.clientHeight,
					image: element.toDataURL(),
					width: element.clientWidth
				};
			});
			await page.getByRole("button", { exact: true, name: "Fullscreen" }).click();
			const fullscreenCanvas = page.getByRole("dialog").locator("canvas");
			await expect(fullscreenCanvas).toBeVisible();
			const resolution = await fullscreenCanvas.evaluate((element, before) => {
				if (!(element instanceof HTMLCanvasElement)) {
					throw new Error("Expected a canvas");
				}
				const scale = Math.min(element.clientWidth / before.width, element.clientHeight / before.height);
				return {
					height: element.height,
					image: element.toDataURL(),
					requiredHeight: before.height * scale * devicePixelRatio,
					requiredWidth: before.width * scale * devicePixelRatio,
					scale,
					width: element.width
				};
			}, before);
			expect(resolution.scale).toBeGreaterThan(1.2);
			expect(resolution.width).toBeGreaterThanOrEqual(resolution.requiredWidth - 1);
			expect(resolution.height).toBeGreaterThanOrEqual(resolution.requiredHeight - 1);
			expect(resolution.image).toBe(before.image);
			expect(await fullscreenCanvas.evaluate((element, original) => element === original, original)).toBe(true);
			await expect(page.getByLabel("Setup runs")).toHaveText("1");
			await page.getByRole("button", { name: "Close fullscreen" }).click();
			await expect(page.getByLabel("Setup runs")).toHaveText("1");
			await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
			expect(await canvas.evaluate(element => element instanceof HTMLCanvasElement ? element.toDataURL() : "")).toBe(before.image);
		});
	});
}

test("the fps prop targets 20 FPS without adding a UI control or resetting playback", async ({ page }) => {
	const canvas = await openStory(page, "sketch-playground--frame-rate-limit");
	const frame = page.getByLabel("Frame", { exact: true });
	await expect.poll(async () => Number(await frame.textContent())).toBeGreaterThan(1);
	const measuredFps = await frame.evaluate(async element => {
		const start = performance.now();
		const initial = Number(element.textContent);
		await new Promise<void>(resolve => {
			function next(timestamp: number) {
				if (timestamp - start >= 1250) {
					resolve();
				} else {
					requestAnimationFrame(next);
				}
			}
			requestAnimationFrame(next);
		});
		return (Number(element.textContent) - initial) * 1000 / (performance.now() - start);
	});
	expect(measuredFps).toBeGreaterThan(14);
	expect(measuredFps).toBeLessThan(25);
	await expect(canvas).not.toHaveAttribute("fps");
	await expect(page.getByLabel("Setup runs")).toHaveText("1");
	await page.getByRole("button", { exact: true, name: "Pause" }).click();
	const pausedFrame = Number(await frame.textContent());
	await page.getByRole("button", { name: "Step one frame" }).click();
	await expect(frame).toHaveText(String(pausedFrame + 1));
	await page.getByRole("button", { exact: true, name: "Fullscreen" }).click();
	await expect(page.getByRole("dialog")).toBeVisible();
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
	await page.getByRole("button", { name: "Close fullscreen" }).click();
	await expect(page.getByLabel("Setup runs")).toHaveText("1");
});
