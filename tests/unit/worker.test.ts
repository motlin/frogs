import {expect, it} from "vite-plus/test";
import {profileKey, readProfile} from "../../src/worker/profiles.ts";
import {relay, roomName} from "../../src/worker/rooms.ts";

it("relays a room message to every other player, and drops oversized ones", () =>
{
	const got: Record<string, string[]> =
	{
		a: [],
		b: [],
		c: [],
	};
	const sockets = ["a", "b", "c"].map((n) => (
	{
		n,
		send: (m: string) => got[n]?.push(m),
	}));
	const [a] = sockets;
	relay('{"t":"chat"}', a!, sockets);
	relay("x".repeat(64 * 1024 + 1), a!, sockets);
	expect(got).toEqual(
		{
			a: [],
			b: ['{"t":"chat"}'],
			c: ['{"t":"chat"}'],
		},
	);
});

it("accepts room names the game makes, and nothing else", () =>
{
	expect(
		["/api/room/frogs-abc12", "/api/room/frogs-", "/api/room/other", "/api/room/frogs-a/b"].map(roomName),
	).toEqual(["frogs-abc12", undefined, undefined, undefined]);
});

it("checks profile keys and keeps only the profile fields the game writes", () =>
{
	expect(["/api/profiles/p4c657669", "/api/profiles/x12", "/api/profiles/p"].map(profileKey)).toEqual([
		"p4c657669",
		undefined,
		undefined,
	]);
	expect(
		[
			{
				k: "Ann",
				bank: 5,
				owned: ["common"],
				t: 1,
				pw:
				{
					s: "s",
					h: "h",
				},
				extra: 1,
			},
			{
				k: "Ann",
				bank: "5",
				owned: ["common"],
				t: 1,
			},
			{
				k: "x".repeat(41),
				bank: 5,
				owned: [],
				t: 1,
			},
		].map(readProfile),
	).toEqual([
		{
			k: "Ann",
			bank: 5,
			owned: ["common"],
			t: 1,
			pw:
			{
				s: "s",
				h: "h",
			},
		},
		undefined,
		undefined,
	]);
});
