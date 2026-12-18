// The Worker in front of the game's static files. It serves only /api/* (see run_worker_first in wrangler.toml):
//
//   /api/room/<name>       a WebSocket into one room, relayed by the Room Durable Object
//
// It backs the window.claude shim in src/online/claude-shim.ts.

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
interface State
{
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
}
declare const WebSocketPair: new () => [WebSocket, WebSocket];

const MAX_PLAYERS = 16;

export default
{
	async fetch(request: Request, env: Env): Promise<Response>
	{
		const {pathname} = new URL(request.url);
		const room = roomName(pathname);
		if (room) return env.ROOMS.get(env.ROOMS.idFromName(room)).fetch(request);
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
