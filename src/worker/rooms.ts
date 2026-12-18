// Room relay for online play: every message a player sends goes to everyone else in the same room, the way claude.ai's
// room capability works in Levi's artifact.

const MAX_MESSAGE = 64 * 1024;

/** The room name in a /api/room/<name> path, if it is one the game makes ("frogs-" and the room code). */
export function roomName(path: string): string | undefined
{
	return /^\/api\/room\/(frogs-[a-z0-9]{1,20})$/.exec(path)?.[1];
}

/** Sends a message from one player to every other player in the room. Oversized messages are dropped. */
export function relay<
	S extends
	{
		send(message: string): void;
	},
>(message: string, from: S, sockets: Iterable<S>): void
{
	if (message.length > MAX_MESSAGE) return;
	for (const socket of sockets)
	{
		if (socket === from) continue;
		try
		{
			socket.send(message);
		}
		catch
		{
			// A player whose connection is closing misses this message, and the runtime drops the socket.
		}
	}
}
