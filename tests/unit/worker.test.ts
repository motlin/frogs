import {expect, it} from "vite-plus/test";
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
