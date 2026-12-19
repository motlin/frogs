import {expect, it} from "vite-plus/test";
import {startAccount, type Progress} from "../../src/online/account.ts";

type Call = [string, string, unknown];

function server(session: unknown, stored: unknown)
{
	const calls: Call[] = [];
	const fetch = async (url: string, init?: RequestInit) =>
	{
		const method = init?.method ?? "GET";
		const body = typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined;
		calls.push([method, url, body]);
		if (url === "/api/auth/get-session") return Promise.resolve(Response.json(session));
		if (url === "/api/me/profile" && method === "GET") return Promise.resolve(Response.json(stored));
		return Promise.resolve(Response.json(body ?? null));
	};
	return {
		calls,
		fetch,
	};
}

const ann =
{
	user:
	{
		name: "Ann",
		email: "ann@example.com",
		username: null,
	},
};

async function run(session: unknown, stored: unknown, local: Progress | undefined)
{
	const {calls, fetch} = server(session, stored);
	const seen: unknown[] = [];
	const account = startAccount(
		{
			fetch,
			now: () => 7,
			onAccount: (a) => seen.push(["account", a?.name ?? null]),
			onProgress: (p) => seen.push(["progress", p]),
			localProgress: (name) => (name === "Ann" ? local : undefined),
		},
	);
	await account.ready;
	return {
		account,
		calls,
		seen,
	};
}

it("uploads this computer's progress when the account has none yet", async () =>
{
	const {account, calls, seen} = await run(
		ann,
		{
			bank: 0,
			owned: ["common"],
			t: 0,
		},
		{
			bank: 50,
			owned: ["common", "tomato"],
		},
	);
	expect([account.name(), account.owns("ann"), account.owns("bo"), seen, calls]).toEqual([
		"Ann",
		true,
		false,
		[["account", "Ann"]],
		[
			["GET", "/api/auth/get-session", undefined],
			["GET", "/api/me/profile", undefined],
			[
				"PUT",
				"/api/me/profile",
				{
					bank: 50,
					owned: ["common", "tomato"],
					t: 7,
				},
			],
		],
	]);
});

it("takes the account's saved progress over this computer's, and saves each change once", async () =>
{
	const {account, calls, seen} = await run(
		ann,
		{
			bank: 90,
			owned: ["common"],
			t: 3,
		},
		{
			bank: 50,
			owned: ["common"],
		},
	);
	await account.push(
		{
			bank: 95,
			owned: ["common"],
		},
	);
	await account.push(
		{
			bank: 95,
			owned: ["common"],
		},
	);
	expect([seen, calls.slice(2)]).toEqual([
		[
			["account", "Ann"],
			[
				"progress",
				{
					bank: 90,
					owned: ["common"],
				},
			],
		],
		[
			[
				"PUT",
				"/api/me/profile",
				{
					bank: 95,
					owned: ["common"],
					t: 7,
				},
			],
		],
	]);
});

it("saves nothing for a player who isn't signed in", async () =>
{
	const {account, calls, seen} = await run(
		null,
		null,
		{
			bank: 50,
			owned: ["common"],
		},
	);
	await account.push(
		{
			bank: 60,
			owned: ["common"],
		},
	);
	expect([account.name(), account.owns("ann"), seen, calls]).toEqual([
		null,
		false,
		[],
		[["GET", "/api/auth/get-session", undefined]],
	]);
});
