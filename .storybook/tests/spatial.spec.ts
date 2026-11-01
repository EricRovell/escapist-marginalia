import { expect, test } from "@playwright/test";

import type { Page } from "@playwright/test";

const stories = [
	"boid-behavior--single-boid",
	"boid-behavior--paused-for-stepping",
	"boid-behavior--perception",
	"boid-behavior--alignment",
	"boid-behavior--cohesion",
	"boid-behavior--separation",
	"boid-behavior--flocking",
	"quadtree-spatial-queries--circle-query",
	"quadtree-spatial-queries--rectangle-query",
	"quadtree-spatial-queries--clustered-points",
	"quadtree-spatial-queries--capacity-limit",
	"quadtree-spatial-queries--empty-tree"
];

async function openStory(page: Page, id: string) {
	await page.goto(`/iframe.html?id=${id}&viewMode=story`);
	const canvas = page.locator("canvas");
	await expect(canvas).toBeVisible();
	await expect(page.locator("body")).not.toHaveClass(/sb-show-errordisplay/);
	return canvas;
}

async function expectMatchingQuery(page: Page) {
	await expect.poll(async () => {
		const query = Number(await page.getByLabel("Query matches", { exact: true }).textContent());
		const scan = Number(await page.getByLabel("Full scan matches").textContent());
		return query - scan;
	}).toBe(0);
}

for (const story of stories) {
	test(`${story} draws the example without errors`, async ({ page }) => {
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
		await expect(page.getByRole("alert")).toHaveCount(0);
		expect(errors).toEqual([]);
	});
}

test("a paused boid advances one fixed tick and resets to its seeded position", async ({ page }) => {
	await openStory(page, "boid-behavior--paused-for-stepping");
	await expect(page.getByLabel("First boid x")).not.toHaveText("0.00");
	const x = Number(await page.getByLabel("First boid x").textContent());
	const y = await page.getByLabel("First boid y").textContent();
	await page.getByRole("button", { name: "Step one frame" }).click();
	await expect(page.getByLabel("First boid x")).toHaveText((x + 1.5).toFixed(2));
	await expect(page.getByLabel("First boid y")).toHaveText(y ?? "");
	await page.getByRole("button", { name: "Reset sketch" }).click();
	await expect(page.getByLabel("First boid x")).toHaveText(x.toFixed(2));
	await expect(page.getByRole("button", { exact: true, name: "Play" })).toBeVisible();
});

for (const shape of [ "circle", "rectangle" ]) {
	test(`${shape} queries match a full scan at the center, corners, and pointer`, async ({ page }) => {
		const canvas = await openStory(page, `quadtree-spatial-queries--${shape}-query`);
		await expect(page.getByLabel("Stored points")).toHaveText("180");
		await expectMatchingQuery(page);
		await page.getByRole("slider", { name: "Query x" }).press("Home");
		await page.getByRole("slider", { name: "Query y" }).press("End");
		await expectMatchingQuery(page);
		await page.getByRole("slider", { name: "Query x" }).press("End");
		await page.getByRole("slider", { name: "Query y" }).press("Home");
		await expectMatchingQuery(page);
		await canvas.hover({ position: { x: 250, y: 150 } });
		await expectMatchingQuery(page);
	});
}

test("an empty quadtree supports keyboard and pointer insertion and clearing", async ({ page }) => {
	const canvas = await openStory(page, "quadtree-spatial-queries--empty-tree");
	await expect(page.getByLabel("Stored points")).toHaveText("0");
	await page.getByRole("button", { name: "Add point at query" }).click();
	await expect(page.getByLabel("Stored points")).toHaveText("1");
	await expect(page.getByLabel("Query matches", { exact: true })).toHaveText("1");
	await canvas.click({ position: { x: 100, y: 100 } });
	await expect(page.getByLabel("Stored points")).toHaveText("2");
	await expectMatchingQuery(page);
	await page.getByRole("button", { name: "Clear points" }).click();
	await expect(page.getByLabel("Stored points")).toHaveText("0");
	await expect(page.getByLabel("Tree nodes")).toHaveText("1");
	await expectMatchingQuery(page);
});

test("reset restores the seeded quadtree points and drawing", async ({ page }) => {
	const canvas = await openStory(page, "quadtree-spatial-queries--circle-query");
	await expect(page.getByLabel("Stored points")).toHaveText("180");
	const image = await canvas.evaluate(element => element instanceof HTMLCanvasElement ? element.toDataURL() : "");
	await page.getByRole("button", { name: "Add point at query" }).click();
	await expect(page.getByLabel("Stored points")).toHaveText("181");
	await page.getByRole("button", { name: "Clear points" }).click();
	await expect(page.getByLabel("Stored points")).toHaveText("0");
	await page.getByRole("button", { name: "Reset points" }).click();
	await expect(page.getByLabel("Stored points")).toHaveText("180");
	await expect.poll(() => canvas.evaluate(element => element instanceof HTMLCanvasElement ? element.toDataURL() : "")).toBe(image);
});

test("capacity limits report every rejected insertion", async ({ page }) => {
	await openStory(page, "quadtree-spatial-queries--capacity-limit");
	const accepted = Number(await page.getByLabel("Stored points").textContent());
	const rejected = Number(await page.getByLabel("Rejected points").textContent());
	expect(accepted).toBeGreaterThan(0);
	expect(rejected).toBeGreaterThan(0);
	expect(accepted + rejected).toBe(100);
	await expectMatchingQuery(page);
});
