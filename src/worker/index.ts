// The Worker in front of the game's static files. It serves only /api/* (see run_worker_first in wrangler.toml):
//
//   /api/room/<name>     a WebSocket into one online room, relayed by the Room Durable Object (no sign-in needed)
//   /api/auth/*          Better Auth: emailed sign-in links, username and password sign-in, sessions (src/worker/auth.ts)
//   /api/me/profile      GET or PUT the signed-in player's bank and frogs, kept in their own Player Durable Object
//   /api/me/login        POST a username and password for the signed-in player
//   /api/config          the public settings the page needs (the Turnstile site key)

import {drizzleAdapter} from "@better-auth/drizzle-adapter";
import {DurableObject} from "cloudflare:workers";
import {drizzle} from "drizzle-orm/d1";
import {createAuth, setLogin, type Auth} from "./auth.ts";
import * as schema from "./db/schema.ts";
import {keepNewer, readProgress, type Progress} from "./progress.ts";
import {relay, roomName} from "./rooms.ts";

// Secrets and test settings, which wrangler.toml doesn't list, so `wrangler types` can't see them.
declare global
{
	interface Env
	{
		BETTER_AUTH_SECRET: string;
		TURNSTILE_SECRET_KEY?: string;
		/** Set only by the browser tests' harness: emails go to /api/e2e/inbox and Turnstile is off. */
		E2E?: string;
	}
}

const MAX_PLAYERS = 16;
const MAX_SAVE_BYTES = 4096;
const NEW_PLAYER: Progress =
{
	bank: 0,
	owned: ["common"],
	t: 0,
};

/** The last email sent to each address, kept only in the browser tests, which read sign-in links from it. */
const e2eInbox = new Map<string, unknown>();

const json = (body: unknown, status = 200) =>
	Response.json(
		body,
		{
			status,
		},
	);
const text = (body: string, status: number) =>
	new Response(
		body,
		{
			status,
		},
	);

function authFor(env: Env): Auth
{
	const e2e = env.E2E === "1";
	if (!e2e && !env.TURNSTILE_SECRET_KEY) throw new Error("TURNSTILE_SECRET_KEY is not set");
	return createAuth(
		{
			baseURL: env.BETTER_AUTH_URL,
			secret: env.BETTER_AUTH_SECRET,
			database: drizzleAdapter(
				drizzle(
					env.DB,
					{
						schema,
					},
				),
				{
					provider: "sqlite",
					schema,
				},
			),
			sendEmail: async (email) =>
			{
				if (e2e) e2eInbox.set(email.to, email);
				else
					await env.EMAIL.send(
						{
							...email,
							from:
							{
								email: env.EMAIL_FROM,
								name: "Frogs",
							},
						},
					);
			},
			turnstileSecret: e2e ? undefined : env.TURNSTILE_SECRET_KEY,
		},
	);
}

/** Cookie-authenticated writes outside Better Auth only come from the game's own page. */
const sameOrigin = (request: Request, env: Env) =>
	request.headers.get("Origin") === new URL(env.BETTER_AUTH_URL).origin;

async function me(request: Request, env: Env, path: string): Promise<Response>
{
	const auth = authFor(env);
	if (request.method !== "GET" && !sameOrigin(request, env)) return text("Forbidden", 403);
	if (path === "/api/me/login" && request.method === "POST")
	{
		const body: unknown = await request.json().catch(() => null);
		const fields = new Map<string, unknown>(typeof body === "object" && body !== null ? Object.entries(body) : []);
		const username = fields.get("username"),
			password = fields.get("password");
		if (typeof username !== "string" || typeof password !== "string")
			return json(
				{
					message: "Type a username and password.",
				},
				400,
			);
		const result = await setLogin(
			auth,
			request.headers,
			{
				username,
				password,
			},
		);
		return json(
			{
				message: result.message,
			},
			result.status,
		);
	}
	if (path !== "/api/me/profile") return text("Not found", 404);
	const session = await auth.api.getSession(
		{
			headers: request.headers,
		},
	);
	if (!session) return text("Sign in first", 401);
	const player = env.PLAYERS.get(env.PLAYERS.idFromName(session.user.id));
	if (request.method === "GET") return json(await player.load());
	if (request.method !== "PUT") return text("Method not allowed", 405);
	const save = await request.text();
	if (save.length > MAX_SAVE_BYTES) return text("Too large", 413);
	let progress: Progress | undefined;
	try
	{
		progress = readProgress(JSON.parse(save));
	}
	catch
	{
		progress = undefined;
	}
	if (!progress) return text("Bad progress", 400);
	return json(await player.save(progress));
}

export default
{
	async fetch(request: Request, env: Env): Promise<Response>
	{
		const {pathname, searchParams} = new URL(request.url);
		const room = roomName(pathname);
		if (room) return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
		if (pathname.startsWith("/api/auth/")) return authFor(env).handler(request);
		if (pathname.startsWith("/api/me/")) return me(request, env, pathname);
		if (pathname === "/api/config")
			return json(
				{
					turnstileSiteKey: env.E2E === "1" ? "" : env.TURNSTILE_SITE_KEY,
				},
			);
		if (pathname === "/api/e2e/inbox" && env.E2E === "1")
			return json(e2eInbox.get(searchParams.get("to") ?? "") ?? null);
		if (pathname.startsWith("/api/")) return text("Not found", 404);
		return env.ASSETS.fetch(request);
	},
} satisfies ExportedHandler<Env>;

/** One online room. Players connect over WebSockets, and each message goes to everyone else in the room. */
export class Room extends DurableObject<Env>
{
	override fetch(request: Request): Response
	{
		if (request.headers.get("Upgrade") !== "websocket") return text("Expected a WebSocket", 426);
		if (this.ctx.getWebSockets().length >= MAX_PLAYERS) return text("Room is full", 429);
		const {0: client, 1: server} = new WebSocketPair();
		this.ctx.acceptWebSocket(server);
		return new Response(
			null,
			{
				status: 101,
				webSocket: client,
			},
		);
	}

	override webSocketMessage(socket: WebSocket, message: string | ArrayBuffer): void
	{
		if (typeof message === "string") relay(message, socket, this.ctx.getWebSockets());
	}
}

/** One signed-in player's progress. Only the Worker reaches it, after checking the player's session. */
export class Player extends DurableObject<Env>
{
	async load(): Promise<Progress>
	{
		return (await this.ctx.storage.get<Progress>("progress")) ?? NEW_PLAYER;
	}

	async save(next: Progress): Promise<Progress>
	{
		const kept = keepNewer(await this.ctx.storage.get<Progress>("progress"), next);
		await this.ctx.storage.put("progress", kept);
		return kept;
	}
}
