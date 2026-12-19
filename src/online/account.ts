// Sign-in on the setup screen, and syncing the signed-in player's bank and frogs with their account (src/worker/).
//
// Only the signed-in player syncs: their profile in the game is the one named after their account, and other players on
// the same computer stay local. When the account has no saved progress yet, this computer's progress for that name is
// uploaded; after that the account's copy wins on every sign-in.

interface Account
{
	name: string;
	email: string;
	username: string | null;
}

export interface Progress
{
	bank: number;
	owned: string[];
}

interface Hooks
{
	fetch?: (url: string, init?: RequestInit) => Promise<Response>;
	now?: () => number;
	/** The signed-in account, whenever it changes: signing in, or signing out (null). */
	onAccount: (account: Account | null) => void;
	/** The account's saved progress, to put in the signed-in player's profile. */
	onProgress: (progress: Progress) => void;
	/** This computer's progress for a player name, to upload when the account has none. */
	localProgress: (name: string) => Progress | undefined;
}

const key = (name: string) => name.trim().toLowerCase();

const fields = (value: unknown) =>
	new Map<string, unknown>(typeof value === "object" && value !== null ? Object.entries(value) : []);

function readAccount(session: unknown): Account | null
{
	const user = fields(fields(session).get("user"));
	const name = user.get("name"),
		email = user.get("email"),
		username = user.get("username");
	if (typeof name !== "string" || typeof email !== "string") return null;
	return {
		name,
		email,
		username: typeof username === "string" ? username : null,
	};
}

function readProgress(value: unknown):
	| (Progress &
	  {
			t: number;
	  })
	| null
{
	const f = fields(value);
	const bank = f.get("bank"),
		owned = f.get("owned"),
		t = f.get("t");
	if (typeof bank !== "number" || typeof t !== "number" || !Array.isArray(owned)) return null;
	return {
		bank,
		owned: owned.filter((o): o is string => typeof o === "string"),
		t,
	};
}

async function message(response: Response, fallback: string): Promise<string>
{
	const body: unknown = await response.json().catch(() => null);
	const text = fields(body).get("message");
	return typeof text === "string" && text ? text : fallback;
}

/** Starts the account: loads the session and the signed-in player's progress, and keeps saving their changes. */
export function startAccount(hooks: Hooks)
{
	const fetch = hooks.fetch ?? (async (url: string, init?: RequestInit) => globalThis.fetch(url, init));
	const now = hooks.now ?? Date.now;
	let account: Account | null = null;
	let sent = "";
	let saving = Promise.resolve();

	const send = async (method: string, url: string, body?: unknown, headers: Record<string, string> = {}) =>
		fetch(
			url,
			{
				method,
				credentials: "same-origin",
				headers:
					body === undefined
						? headers
						:
							{
								"content-type": "application/json",
								...headers,
							},
				...(body === undefined
					? {}
					:
						{
							body: JSON.stringify(body),
						}),
			},
		);

	async function push(progress: Progress): Promise<void>
	{
		if (!account) return;
		const json = JSON.stringify([progress.bank, progress.owned]);
		if (json === sent) return saving;
		sent = json;
		const save =
		{
			bank: progress.bank,
			owned: [...progress.owned],
			t: now(),
		};
		const previous = saving;
		saving = (async () =>
		{
			await previous;
			await send("PUT", "/api/me/profile", save).catch(() => undefined);
		})();
		return saving;
	}

	async function load(): Promise<void>
	{
		const session: unknown = await (await send("GET", "/api/auth/get-session")).json().catch(() => null);
		const before = JSON.stringify(account);
		account = readAccount(session);
		sent = "";
		if (JSON.stringify(account) !== before) hooks.onAccount(account);
		if (!account) return;
		const stored = readProgress(await (await send("GET", "/api/me/profile")).json().catch(() => null));
		if (stored && stored.t > 0)
		{
			sent = JSON.stringify([stored.bank, stored.owned]);
			hooks.onProgress(
				{
					bank: stored.bank,
					owned: stored.owned,
				},
			);
			return;
		}
		const local = hooks.localProgress(account.name);
		if (local && (local.bank > 0 || local.owned.length > 1)) await push(local);
	}

	const ready = load().catch(() =>
	{
		account = null;
		hooks.onAccount(null);
	});

	return {
		ready,
		push,
		name: () => account?.name ?? null,
		account: () => account,
		owns: (nameKey: string) => account !== null && key(account.name) === nameKey,
		/** Emails a sign-in link. A new account takes `name` as the player's name in the game. */
		async requestLink(
			name: string,
			email: string,
			captcha: string,
		): Promise<
		{
			ok: boolean;
			message: string;
		}>
		{
			const response = await send(
				"POST",
				"/api/auth/sign-in/magic-link",
				{
					email,
					name,
					callbackURL: "/",
				},
				{
					"x-captcha-response": captcha,
				},
			);
			return response.ok
				?
					{
						ok: true,
						message: `Check ${email} for a sign-in link. It works for 15 minutes.`,
					}
				:
					{
						ok: false,
						message: await message(response, "That didn't work. Check the email address and try again."),
					};
		},
		async signInWithPassword(
			username: string,
			password: string,
		): Promise<
		{
			ok: boolean;
			message: string;
		}>
		{
			const response = await send(
				"POST",
				"/api/auth/sign-in/username",
				{
					username,
					password,
				},
			);
			if (!response.ok)
				return {
					ok: false,
					message: "That username and password don't match.",
				};
			await load();
			return {
				ok: true,
				message: "",
			};
		},
		async setLogin(
			username: string,
			password: string,
		): Promise<
		{
			ok: boolean;
			message: string;
		}>
		{
			const response = await send(
				"POST",
				"/api/me/login",
				{
					username,
					password,
				},
			);
			const text = await message(response, "That didn't work. Try again.");
			if (response.ok && account)
				account =
				{
					...account,
					username: username.toLowerCase(),
				};
			return {
				ok: response.ok,
				message: text,
			};
		},
		async signOut(): Promise<void>
		{
			await saving;
			await send("POST", "/api/auth/sign-out", {}).catch(() => undefined);
			account = null;
			sent = "";
			hooks.onAccount(null);
		},
	};
}

export type AccountHandle = ReturnType<typeof startAccount>;
