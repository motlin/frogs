// The Worker in front of the game's static files. It serves only /api/* (see run_worker_first in wrangler.toml):
//
//   /api/room/<name>       a WebSocket into one room, relayed by the Room Durable Object
//   /api/profiles          GET every player profile
//   /api/profiles/<key>    PUT one player profile
//
// Both back the window.claude shim in src/online/claude-shim.ts.

import {profileKey, readProfile, type Profile} from "./profiles.ts";
import {relay, roomName} from "./rooms.ts";

// The few Workers runtime types used here, declared locally so the browser and Node types stay as they are.
interface DurableObjectStub
{
	fetch(request: Request): Promise<Response>;
}
interface DurableObjectNamespace
{
	idFromName(name: string): unknown;
	get(id: unknown): DurableObjectStub;
}
interface Storage
{
	get<T>(key: string): Promise<T | undefined>;
	put(key: string, value: unknown): Promise<void>;
	list<T>(): Promise<Map<string, T>>;
}
interface State
{
	storage: Storage;
	acceptWebSocket(socket: WebSocket): void;
	getWebSockets(): WebSocket[];
}
interface Env
{
	ASSETS:
	{
		fetch(request: Request): Promise<Response>;
	};
	ROOMS: DurableObjectNamespace;
	PROFILES: DurableObjectNamespace;
}
declare const WebSocketPair: new () => [WebSocket, WebSocket];

const MAX_PLAYERS = 16;
const MAX_PROFILES = 5000;
const MAX_PROFILE_BYTES = 4096;

export default
{
	async fetch(request: Request, env: Env): Promise<Response>
	{
		const {pathname} = new URL(request.url);
		const room = roomName(pathname);
		if (room) return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
		if (pathname === "/api/profiles" || profileKey(pathname))
			return env.PROFILES.get(env.PROFILES.idFromName("all")).fetch(request);
		if (pathname.startsWith("/api/"))
			return new Response(
				"Not found",
				{
					status: 404,
				},
			);
		return env.ASSETS.fetch(request);
	},
};

/** One online room. Players connect over WebSockets, and each message goes to everyone else in the room. */
export class Room
{
	constructor(private readonly state: State)
	{
	}

	fetch(request: Request): Response
	{
		if (request.headers.get("Upgrade") !== "websocket")
			return new Response(
				"Expected a WebSocket",
				{
					status: 426,
				},
			);
		if (this.state.getWebSockets().length >= MAX_PLAYERS)
			return new Response(
				"Room is full",
				{
					status: 429,
				},
			);
		const [client, server] = new WebSocketPair();
		this.state.acceptWebSocket(server);
		return new Response(
			null,
			{
				status: 101,
				webSocket: client,
			} as ResponseInit,
		);
	}

	webSocketMessage(socket: WebSocket, message: string | ArrayBuffer): void
	{
		if (typeof message === "string") relay(message, socket, this.state.getWebSockets());
	}
}

/** Every player profile, in one Durable Object's storage. A write older than the stored profile is ignored. */
export class Profiles
{
	constructor(private readonly state: State)
	{
	}

	async fetch(request: Request): Promise<Response>
	{
		const {storage} = this.state;
		const key = profileKey(new URL(request.url).pathname);
		if (!key)
		{
			if (request.method !== "GET")
				return new Response(
					"Method not allowed",
					{
						status: 405,
					},
				);
			return Response.json([...(await storage.list<Profile>()).values()]);
		}
		if (request.method !== "PUT")
			return new Response(
				"Method not allowed",
				{
					status: 405,
				},
			);
		const text = await request.text();
		if (text.length > MAX_PROFILE_BYTES)
			return new Response(
				"Too large",
				{
					status: 413,
				},
			);
		let profile: Profile | undefined;
		try
		{
			profile = readProfile(JSON.parse(text));
		}
		catch
		{
			profile = undefined;
		}
		if (!profile)
			return new Response(
				"Bad profile",
				{
					status: 400,
				},
			);
		const old = await storage.get<Profile>(key);
		if (!old && (await storage.list()).size >= MAX_PROFILES)
			return new Response(
				"Full",
				{
					status: 507,
				},
			);
		if (!old || profile.t >= old.t) await storage.put(key, profile);
		return new Response(
			null,
			{
				status: 204,
			},
		);
	}
}
