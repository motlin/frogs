import {expect, test, type Page} from "@playwright/test";

// Two players on two computers: Ann hosts a room and Bo joins it with the code, through the Worker's room relay.
async function player(page: Page, name: string): Promise<void>
{
	await page.addInitScript((n) =>
	{
		localStorage.setItem("frogs-names", JSON.stringify([n, "Poppy", "Fig", "Sun"]));
	}, name);
	await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async (route) => route.abort());
	await page.goto("/");
}

async function makePassword(page: Page, name: string): Promise<void>
{
	await expect(page.locator("#pwt")).toHaveText(`Make a password for ${name}`);
	await page.locator("#pw1").fill("lily");
	await page.locator("#pw2").fill("lily");
	await page.locator("#pwf button[type=submit]").click();
}

test("a friend joins a hosted room by its code, and both play the same game", async ({browser}) =>
{
	const [host, guest] = await Promise.all([1, 2].map(async () => (await browser.newContext()).newPage()));
	await player(host!, "Ann");
	await player(guest!, "Bo");

	await host!.locator("#ncode").fill("TESTPOND");
	await host!.locator("#nhost").click();
	await makePassword(host!, "Ann");
	await expect(host!.locator("#online b.code")).toHaveText("TESTPOND");

	await guest!.locator("#ncode").fill("testpond");
	await guest!.locator("#njoin").click();
	await makePassword(guest!, "Bo");
	await expect(guest!.locator("#online li")).toHaveText(["Ann", "Bo"]);
	await expect(host!.locator("#online li")).toHaveText(["Ann (you, host)", "Bo"]);

	await host!.locator("#go").click();
	await expect(guest!.locator("#ov")).toBeHidden();
	await expect(guest!.locator("#pan0 h2")).toHaveText("Bo");
});
