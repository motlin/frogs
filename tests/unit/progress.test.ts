import {expect, it} from "vite-plus/test";
import {keepNewer, readProgress} from "../../src/worker/progress.ts";

it("keeps only the bank, frogs and time a save sends, and refuses anything malformed", () =>
{
	expect(
		[
			{
				bank: 5,
				owned: ["common", "tomato"],
				t: 2,
				k: "Ann",
				pw:
				{
					s: "s",
					h: "h",
				},
			},
			{
				bank: "5",
				owned: ["common"],
				t: 1,
			},
			{
				bank: -1,
				owned: ["common"],
				t: 1,
			},
			{
				bank: 5,
				owned: ["x".repeat(41)],
				t: 1,
			},
			{
				bank: 5,
				owned: Array.from(
					{
						length: 101,
					},
					() => "common",
				),
				t: 1,
			},
			null,
		].map(readProgress),
	).toEqual([
		{
			bank: 5,
			owned: ["common", "tomato"],
			t: 2,
		},
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
	]);
});

it("ignores a save older than the stored progress, so a stale tab can't undo newer progress", () =>
{
	const stored =
	{
		bank: 9,
		owned: ["common"],
		t: 5,
	};
	const older =
	{
		bank: 1,
		owned: ["common"],
		t: 4,
	};
	const newer =
	{
		bank: 12,
		owned: ["common"],
		t: 6,
	};
	expect([keepNewer(undefined, older), keepNewer(stored, older), keepNewer(stored, newer)]).toEqual([
		older,
		stored,
		newer,
	]);
});
