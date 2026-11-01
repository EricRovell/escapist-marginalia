import { expect, test } from "@playwright/test";

import type { Locator, Page } from "@playwright/test";

async function openStory(page: Page, story: string, args = "") {
	await page.goto(`/iframe.html?id=chaos-game-playground--${story}&viewMode=story&args=${args}`);
	const canvas = page.locator("canvas");
	await expect(canvas).toBeVisible();
	await expect(page.locator("body")).not.toHaveClass(/sb-show-errordisplay/);
	return canvas;
}

async function bitmap(canvas: Locator) {
	return canvas.evaluate(element => {
		if (!(element instanceof HTMLCanvasElement)) {
			throw new Error("Expected a canvas");
		}
		return element.toDataURL();
	});
}

for (const story of [
	"paused-for-stepping", "sierpinski-triangle", "colored-triangle", "unrestricted-square",
	"density-map", "restricted-square", "square-no-backward-neighbor", "square-no-opposite-vertex",
	"restriction-subsets", "earlier-choice-restrictions", "polygon-flower", "pentagon", "fixed-distance"
]) {
	test(`chaos game ${story} renders without errors`, async ({ page }) => {
		const errors: string[] = [];
		page.on("pageerror", error => errors.push(error.message));
		const canvas = await openStory(page, story);
		await expect.poll(() => canvas.evaluate(element => {
			if (!(element instanceof HTMLCanvasElement)) {
				throw new Error("Expected a canvas");
			}
			const pixels = element.getContext("2d")?.getImageData(0, 0, element.width, element.height).data;
			return pixels?.some((value, index) => index % 4 === 0 && value > 60);
		})).toBe(true);
		if (story !== "paused-for-stepping" && story !== "density-map") {
			await expect.poll(async () => Number(await page.getByLabel("Points plotted").textContent())).toBeGreaterThan(0);
		}
		await expect(page.getByRole("alert")).toHaveCount(0);
		expect(errors).toEqual([]);
	});
}

test("chaos game stepping accumulates pixels and reset repeats the same choices", async ({ page }) => {
	const canvas = await openStory(page, "paused-for-stepping");
	await expect(page.getByLabel("Points plotted")).toHaveText("0");
	const vertices: string[] = [];
	for (let count = 1; count <= 4; count++) {
		await page.getByRole("button", { name: "Step one frame" }).click();
		await expect(page.getByLabel("Points plotted")).toHaveText(String(count));
		vertices.push(await page.getByLabel("Last vertex").textContent() ?? "");
	}
	const drawing = await bitmap(canvas);
	await page.getByRole("button", { name: "Reset sketch" }).click();
	await expect(page.getByLabel("Points plotted")).toHaveText("0");
	await expect(page.getByLabel("Last vertex")).toHaveText("None");
	expect(await bitmap(canvas)).not.toBe(drawing);
	for (let count = 1; count <= 4; count++) {
		await page.getByRole("button", { name: "Step one frame" }).click();
		await expect(page.getByLabel("Points plotted")).toHaveText(String(count));
		await expect(page.getByLabel("Last vertex")).toHaveText(vertices[count - 1]);
	}
	expect(await bitmap(canvas)).toBe(drawing);
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
});

test("chaos game stops exactly at the point limit", async ({ page }) => {
	await openStory(page, "sierpinski-triangle", "pointLimit:250;pointsPerFrame:100");
	await expect(page.getByLabel("Points plotted")).toHaveText("250");
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
	await page.getByRole("button", { name: "Step one frame" }).click();
	await expect(page.getByLabel("Points plotted")).toHaveText("250");
});

for (const { forbiddenOffset, story } of [
	{ forbiddenOffset: 0, story: "restricted-square" },
	{ forbiddenOffset: 3, story: "square-no-backward-neighbor" },
	{ forbiddenOffset: 2, story: "square-no-opposite-vertex" }
]) {
	test(`article preset ${story} excludes its forbidden offset`, async ({ page }) => {
		await openStory(page, story, "loop:false;pointsPerFrame:1");
		let previous = 0;
		for (let count = 1; count <= 8; count++) {
			await page.getByRole("button", { name: "Step one frame" }).click();
			await expect(page.getByLabel("Points plotted")).toHaveText(String(count));
			const vertex = Number(await page.getByLabel("Last vertex").textContent()) - 1;
			expect((vertex - previous + 4) % 4).not.toBe(forbiddenOffset);
			previous = vertex;
		}
	});
}

test("article history rules constrain both the last and penultimate choices", async ({ page }) => {
	await openStory(page, "earlier-choice-restrictions", "loop:false;pointsPerFrame:1");
	const history = [ 0 ];
	for (let count = 1; count <= 12; count++) {
		await page.getByRole("button", { name: "Step one frame" }).click();
		await expect(page.getByLabel("Points plotted")).toHaveText(String(count));
		const vertex = Number(await page.getByLabel("Last vertex").textContent()) - 1;
		expect((vertex - history[history.length - 1] + 4) % 4).not.toBe(1);
		if (history.length > 1) {
			expect((vertex - history[history.length - 2] + 4) % 4).not.toBe(3);
		}
		history.push(vertex);
	}
});

for (const [ sides, total ] of [ [ 3, 7 ], [ 4, 15 ], [ 5, 31 ] ]) {
	test(`restriction explorer offers all ${total} subsets for ${sides} sides`, async ({ page }) => {
		await openStory(page, "restriction-subsets", `loop:false;sides:${sides}`);
		await expect(page.getByLabel("Restriction combinations")).toHaveText(String(total));
		await expect(page.getByRole("combobox", { name: "Allowed vertex offsets" }).locator("option")).toHaveCount(total);
	});
}

test("choosing a restriction subset resets the drawing and applies its allowed offsets", async ({ page }) => {
	await openStory(page, "restriction-subsets", "loop:false;pointsPerFrame:1");
	const choices = page.getByRole("combobox", { name: "Allowed vertex offsets" });
	await choices.selectOption("0");
	await expect(page.getByLabel("Vertex restrictions")).toContainText("Allow offsets { 1 }");
	for (let count = 1; count <= 5; count++) {
		await page.getByRole("button", { name: "Step one frame" }).click();
		await expect(page.getByLabel("Points plotted")).toHaveText(String(count));
		await expect(page.getByLabel("Last vertex")).toHaveText(String(count % 4 + 1));
	}
	await choices.selectOption("14");
	await expect(page.getByLabel("Points plotted")).toHaveText("0");
	await expect(page.getByLabel("Vertex restrictions")).toContainText("Allow offsets { 1, 2, 3, 4 }");
});

test("density maps show the triangle center gap and square center coverage", async ({ page }) => {
	const centerPixel = (canvas: Locator) => canvas.evaluate(element => {
		if (!(element instanceof HTMLCanvasElement)) {
			throw new Error("Expected a canvas");
		}
		return Array.from(element.getContext("2d")?.getImageData(Math.floor(element.width / 2), Math.floor(element.height / 2), 1, 1).data ?? []);
	});
	const canvas = await openStory(page, "density-map", "sides:3");
	await expect(page.getByLabel("Polygon copies")).toHaveText("3");
	await expect.poll(() => centerPixel(canvas)).toEqual([ 15, 23, 42, 255 ]);
	await openStory(page, "density-map", "sides:4");
	await expect(page.getByLabel("Polygon copies")).toHaveText("4");
	await expect.poll(async () => (await centerPixel(canvas))[3]).toBe(255);
	await expect.poll(() => centerPixel(canvas)).not.toEqual([ 15, 23, 42, 255 ]);
});
