// A signed-in player's progress: their points bank and the frog species they own, saved in their own Durable Object.
// `t` is when the game made the save, so a stale tab can't overwrite newer progress.

export interface Progress
{
	bank: number;
	owned: string[];
	t: number;
}

const isCount = (value: unknown): value is number =>
	typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const isSpecies = (value: unknown): value is string => typeof value === "string" && value.length <= 40;

/** The progress in a save, keeping only the bank, frogs and time, or undefined if it is malformed. */
export function readProgress(body: unknown): Progress | undefined
{
	if (typeof body !== "object" || body === null) return undefined;
	const fields = new Map<string, unknown>(Object.entries(body));
	const bank = fields.get("bank"),
		owned = fields.get("owned"),
		t = fields.get("t");
	if (!isCount(bank) || !isCount(t)) return undefined;
	if (!Array.isArray(owned) || owned.length > 100 || !owned.every(isSpecies)) return undefined;
	return {
		bank,
		owned: [...owned],
		t,
	};
}

/** The progress to keep: the new save, unless the stored progress is newer. */
export function keepNewer(stored: Progress | undefined, next: Progress): Progress
{
	return stored && stored.t > next.t ? stored : next;
}
