// Levi's artifact plays online through claude.ai's `window.claude.use("room")` and `use("db")`. Off claude.ai those
// don't exist, so this gives the game rooms backed by our Worker (src/worker/), and legacy.js stays as Levi wrote it.
// There is no `db` yet, so profiles stay on each computer: the artifact's shared profiles let anyone overwrite anyone's,
// and saving them needs real sign-in first.

type Handler = (message: {data: unknown; sameTab: boolean}) => void;

interface SocketLike
{
	addEventListener(type: "open" | "error" | "message", listener: (event: {data?: unknown}) => void): void;
	send(message: string): void;
	close(): void;
}

interface Deps
{
	origin: string;
	WebSocket: new (url: string) => SocketLike;
}

/** A room message, {t: type, d: data}, or undefined if the text isn't one. */
function parse(text: unknown):
	|
	  {
			t: string;
			d: unknown;
	  }
	| undefined
{
	try
	{
		const message: unknown = JSON.parse(String(text));
		if (typeof message !== "object" || message === null || !("t" in message) || typeof message.t !== "string")
			return undefined;
		return {
			t: message.t,
			d: "d" in message ? message.d : undefined,
		};
	}
	catch
	{
		return undefined;
	}
}

export function room({origin, WebSocket}: Deps)
{
	return {
		join: async (name: string) =>
			new Promise<
			{
				on(type: string, handler: Handler): void;
				emit(type: string, data: unknown): Promise<void>;
				leave(): Promise<void>;
			}>((resolve, reject) =>
			{
				const socket = new WebSocket(`${origin.replace(/^http/, "ws")}/api/room/${encodeURIComponent(name)}`);
				const handlers = new Map<string, Handler[]>();
				socket.addEventListener("message", ({data}) =>
				{
					const message = parse(data);
					for (const handler of handlers.get(message?.t ?? "") ?? [])
						handler(
							{
								data: message?.d,
								sameTab: false,
							},
						);
				});
				socket.addEventListener("error", () =>
				{
					reject(new Error("Could not connect to the room"));
				});
				socket.addEventListener("open", () =>
				{
					resolve(
						{
							on: (type, handler) => handlers.set(type, [...(handlers.get(type) ?? []), handler]),
							// The artifact's room API is promise-based; a WebSocket send and close return at once.
							// oxlint-disable-next-line typescript/require-await
							emit: async (type, data) =>
							{
								socket.send(
									JSON.stringify(
										{
											t: type,
											d: data,
										},
									),
								);
							},
							// oxlint-disable-next-line typescript/require-await
							leave: async () =>
							{
								socket.close();
							},
						},
					);
				});
			}),
	};
}

/** The `window.claude` the game expects, with `use("room")` backed by the Worker. */
export function claudeShim(deps: Deps)
{
	return {
		// The artifact awaits use(); everything here is ready at once.
		// oxlint-disable-next-line typescript/require-await
		use: async (name: string) =>
		{
			if (name === "room") return room(deps);
			return null;
		},
	};
}

/** Installs the shim, unless the page already has the real `window.claude` (inside claude.ai). */
export function installClaudeShim(): void
{
	if ("claude" in window) return;
	Object.assign(
		window,
		{
			claude: claudeShim(
				{
					origin: location.origin,
					WebSocket,
				},
			),
		},
	);
}
