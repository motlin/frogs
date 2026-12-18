import {expect, it} from "vite-plus/test";
import {claudeShim, db as profilesDb, room as roomOf} from "../../src/online/claude-shim.ts";

class FakeSocket
{
	static last: FakeSocket;
	sent: string[] = [];
	closed = false;
	listeners = new Map<string, (event: {data?: unknown}) => void>();
	constructor(readonly url: string)
	{
		FakeSocket.last = this;
		queueMicrotask(() => this.listeners.get("open")?.({}));
	}
	addEventListener(type: string, listener: (event: {data?: unknown}) => void)
	{
		this.listeners.set(type, listener);
	}
	receive(data: string)
	{
		this.listeners.get("message")?.(
			{
				data,
			},
		);
	}
	send(m: string)
	{
		this.sent.push(m);
	}
	close()
	{
		this.closed = true;
	}
}

it("plays in a room over a WebSocket to the Worker", async () =>
{
	const room = await roomOf(
		{
			origin: "https://frogs.motlin.com",
			WebSocket: FakeSocket,
		},
	).join("frogs-abc");
	const heard: unknown[] = [];
	room.on("chat", (m) => heard.push(m));
	await room.emit(
		"chat",
		{
			id: "me",
			t: "hi",
		},
	);
	FakeSocket.last.receive(
		JSON.stringify(
			{
				t: "chat",
				d:
				{
					id: "you",
					t: "yo",
				},
			},
		),
	);
	FakeSocket.last.receive(
		JSON.stringify(
			{
				t: "lob",
				d: {},
			},
		),
	);
	await room.leave();
	expect([FakeSocket.last.url, FakeSocket.last.sent, heard, FakeSocket.last.closed]).toEqual([
		"wss://frogs.motlin.com/api/room/frogs-abc",
		[
			JSON.stringify(
				{
					t: "chat",
					d:
					{
						id: "me",
						t: "hi",
					},
				},
			),
		],
		[
			{
				data:
				{
					id: "you",
					t: "yo",
				},
				sameTab: false,
			},
		],
		true,
	]);
});

it("offers the room and db capabilities, and nothing else", async () =>
{
	const shim = claudeShim(
		{
			origin: "https://frogs.motlin.com",
			WebSocket: FakeSocket,
			fetch: async () => Promise.resolve(new Response()),
		},
	);
	expect(await Promise.all(["room", "db", "user"].map(async (n) => Object.keys((await shim.use(n)) ?? {})))).toEqual([
		["join"],
		["doc", "collection"],
		[],
	]);
});

it("saves and lists profiles through the Worker", async () =>
{
	const calls: [string, string | undefined, string | undefined][] = [];
	const fetch = async (url: string, init?: RequestInit) =>
	{
		calls.push([url, init?.method, init?.body as string | undefined]);
		return Promise.resolve(
			Response.json([
				{
					k: "Ann",
					bank: 3,
					owned: ["common"],
					t: 1,
				},
			]),
		);
	};
	const db = profilesDb(
		{
			fetch,
		},
	);
	await db.doc("profiles/p416e6e").set(
		{
			k: "Ann",
			bank: 3,
			owned: ["common"],
			t: 1,
		},
	);
	const snapshot = await new Promise<
	{
		docs:
		{
			data: () => unknown;
		}[];
		metadata:
		{
			fromCache: boolean;
		};
	}>((resolve) =>
	{
		db.collection("profiles").onSnapshot(resolve, () => {});
	});
	expect([calls, snapshot.docs.map((d) => d.data()), snapshot.metadata]).toEqual([
		[
			[
				"/api/profiles/p416e6e",
				"PUT",
				JSON.stringify(
					{
						k: "Ann",
						bank: 3,
						owned: ["common"],
						t: 1,
					},
				),
			],
			["/api/profiles", undefined, undefined],
		],
		[
			{
				k: "Ann",
				bank: 3,
				owned: ["common"],
				t: 1,
			},
		],
		{
			fromCache: false,
		},
	]);
});
