import {expect, it} from "vite-plus/test";
import {CHEAT_ITERATIONS, CHEAT_SALT, cheatHash, isCheat} from "../../src/game/cheats.ts";

// LILYPAD is a made-up code for this test; the game's real codes exist only as hashes.
const LILYPAD = "b3f0f4c1b0b8f4e3a3f3d8e95a4d4c0fdd2b1c8f5b6a1f1e0f8b2a5d0c4e3f21";

it("hashes a code with PBKDF2-SHA256, the salt and many rounds", async () =>
{
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode("LILYPAD"), "PBKDF2", false, [
		"deriveBits",
	]);
	const bits = await crypto.subtle.deriveBits(
		{
			name: "PBKDF2",
			hash: "SHA-256",
			salt: new TextEncoder().encode(CHEAT_SALT),
			iterations: CHEAT_ITERATIONS,
		},
		key,
		256,
	);
	const expected = Buffer.from(bits).toString("hex");
	expect(await cheatHash("LILYPAD")).toBe(expected);
});

it("matches a typed code against a hash after trimming, and rejects anything else", async () =>
{
	const hash = await cheatHash("LILYPAD");
	expect([
		await isCheat("  LILYPAD ", hash),
		await isCheat("lilypad", hash),
		await isCheat("", hash),
		await isCheat("LILYPAD", LILYPAD),
	]).toEqual([true, false, false, false]);
});
