// Player profiles that follow a name to any computer: the bank, the frogs owned, and an optional password hash. The
// game writes them with the shape below (see cloudWrite in legacy.js); anything else is refused.

export interface Profile
{
	k: string;
	bank: number;
	owned: string[];
	t: number;
	pw?:
	{
		s: string;
		h: string;
	};
}

/** The storage key in a /api/profiles/<key> path: "p" and the hex of the player's name, as the game makes it. */
export function profileKey(path: string): string | undefined
{
	return /^\/api\/profiles\/(p[0-9a-f]{2,120})$/.exec(path)?.[1];
}

const isText = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;
const isCount = (value: unknown): value is number =>
	typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const fields = (value: unknown) =>
	new Map<string, unknown>(typeof value === "object" && value !== null ? Object.entries(value) : []);

/** The profile in a request body, keeping only the fields the game writes, or undefined if it is malformed. */
export function readProfile(body: unknown): Profile | undefined
{
	const f = fields(body);
	const [k, bank, owned, t, pw] = ["k", "bank", "owned", "t", "pw"].map((name) => f.get(name));
	if (!isText(k, 40) || k === "" || !isCount(bank) || !isCount(t)) return undefined;
	if (!Array.isArray(owned) || owned.length > 100 || !owned.every((o) => isText(o, 40))) return undefined;
	const profile: Profile =
	{
		k,
		bank,
		owned,
		t,
	};
	if (pw !== undefined && pw !== null)
	{
		const [s, h] = ["s", "h"].map((name) => fields(pw).get(name));
		if (!isText(s, 40) || !isText(h, 80)) return undefined;
		profile.pw =
		{
			s,
			h,
		};
	}
	return profile;
}
