import {expect, test, type Page} from "@playwright/test";

// Ann signs in by an emailed link on her own computer, adds a username and password, then signs in with them on a
// second computer, where her bank from the first one is waiting. The harness keeps sign-in emails at /api/e2e/inbox.
async function open(page: Page, profiles: unknown): Promise<void>
{
	await page.addInitScript((saved) =>
	{
		if (localStorage.getItem("frogs-names")) return;
		localStorage.setItem("frogs-names", JSON.stringify(["Ann", "Poppy", "Fig", "Sun"]));
		localStorage.setItem("frogs-profiles", JSON.stringify(saved));
		// The game clears saved progress from before its current save format unless this is set.
		localStorage.setItem("frogs-epoch", "2");
	}, profiles);
	await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async (route) => route.abort());
	// A slow answer from /api/config, as on a busy CI runner, so the form is sent before the box knows whether a robot
	// check is needed.
	await page.route("**/api/config", async (route) =>
	{
		await new Promise((resolve) =>
		{
			setTimeout(resolve, 1500);
		});
		await route.continue();
	});
	await page.goto("/");
}

test("a player signs in by email, adds a password, and finds their bank on another computer", async ({browser}) =>
{
	const home = await (await browser.newContext()).newPage();
	await open(
		home,
		{
			ann:
			{
				bank: 50,
				owned: ["common"],
			},
		},
	);
	const box = home.locator("#acct");
	await box
		.getByRole(
			"button",
			{
				name: "Sign in",
			},
		)
		.click();
	await box.getByLabel("Email").fill("ann@example.com");
	await box
		.getByRole(
			"button",
			{
				name: "Email me a link",
			},
		)
		.click();
	await expect(box).toContainText("Check ann@example.com for a sign-in link.");

	const email: unknown = await (await home.request.get("/api/e2e/inbox?to=ann@example.com")).json();
	const link = /http:\/\/127\.0\.0\.1:\d+\/api\/auth\/magic-link\/verify\S+/
		.exec(JSON.stringify(email))?.[0]
		.replace(/\\n.*$/, "");
	await home.goto(link!);
	await expect(box).toContainText("Signed in as Ann.");
	await box
		.getByRole(
			"button",
			{
				name: "Add a username and password",
			},
		)
		.click();
	await box.getByLabel("Username").fill("ann_frog");
	await box.getByLabel("New password").fill("lily-pad");
	await box
		.getByRole(
			"button",
			{
				name: "Save",
			},
		)
		.click();
	await expect(box).toContainText("Saved. Sign in with ann_frog and your password on any computer.");

	const away = await (await browser.newContext()).newPage();
	await open(away, {});
	const awayBox = away.locator("#acct");
	await expect(away.locator('.bk[data-i="0"]')).toHaveText("0");
	await awayBox
		.getByRole(
			"button",
			{
				name: "Sign in",
			},
		)
		.click();
	await awayBox
		.getByRole(
			"button",
			{
				name: "Use a username and password instead",
			},
		)
		.click();
	await awayBox.getByLabel("Username").fill("ann_frog");
	await awayBox.getByLabel("Password").fill("lily-pad");
	await awayBox
		.getByRole(
			"button",
			{
				name: "Sign in",
			},
		)
		.click();
	await expect(awayBox).toContainText("Signed in as Ann (ann_frog).");
	await expect(away.locator('.bk[data-i="0"]')).toHaveText("50");
});
