import {expect, test} from "@playwright/test";

test("the game loads on its setup screen over the pond and reports no errors", async ({page}) =>
{
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	// The page's only outside request is its Google font, which the game can do without.
	await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async (route) => route.abort());
	await page.goto("/");
	await expect(page.locator("#ovc h2")).toHaveText("Frogs");
	await expect(page.locator("#go")).toHaveText("Start (Enter)");
	await expect(page.locator("canvas#board")).toBeVisible();
	expect(errors).toStrictEqual([]);
});

test("Start begins a game, and Pip claims new pond tiles by stepping out of the starting patch", async ({page}) =>
{
	const errors: string[] = [];
	page.on("pageerror", (error) => errors.push(error.message));
	await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async (route) => route.abort());
	await page.goto("/");
	await page.locator("#go").click();
	// A new player makes a password before their first game, one box for each of the two default players.
	for (const name of ["Pip", "Poppy"])
	{
		await expect(page.locator("#pwt")).toHaveText(`Make a password for ${name}`);
		await page.locator("#pw1").fill("lily");
		await page.locator("#pw2").fill("lily");
		await page.locator("#pwf button[type=submit]").click();
	}
	await expect(page.locator("#ov")).toBeHidden();
	await expect(page.locator("#pan0 h2")).toHaveText("Pip");
	const start = Number(await page.locator("#terr").textContent());
	// The pond is random, so a rock or tree may block one way: step out in every direction until a new tile is claimed.
	await expect
		.poll(async () =>
		{
			for (const key of ["a", "w", "a", "s", "d"]) await page.keyboard.press(key);
			return Number(await page.locator("#terr").textContent());
		})
		.toBeGreaterThan(start);
	expect(errors).toStrictEqual([]);
});
