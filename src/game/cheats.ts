// The cheat codes are public in this repo only as salted PBKDF2-SHA256 hashes. A million rounds makes each guess slow,
// so guessing the codes from the hashes is impractical, while checking one typed code still takes well under a second.
export const CHEAT_SALT = "frogs-fdfed44ea86136c3475cf0b630557c87";
export const CHEAT_ITERATIONS = 1_000_000;

// Gives the player every frog and turns on the cheat list.
export const ALL_FROGS_HASH = "706e40c6a4901fba2231cc4496c8874e0dcaf5e2e1c0b2e6de9136e791b69857";
// Typed into the code box followed by M, gives the player the hidden God Frog.
export const GOD_FROG_HASH = "9864c344de5a03ce8750802e8eae9816122df94e65e8f88923aa0015020354d4";

const encoder = new TextEncoder();

export async function cheatHash(code: string): Promise<string>
{
	const key = await crypto.subtle.importKey("raw", encoder.encode(code), "PBKDF2", false, ["deriveBits"]);
	const bits = await crypto.subtle.deriveBits(
		{
			name: "PBKDF2",
			hash: "SHA-256",
			salt: encoder.encode(CHEAT_SALT),
			iterations: CHEAT_ITERATIONS,
		},
		key,
		256,
	);
	return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function isCheat(typed: string, hash: string): Promise<boolean>
{
	const code = typed.trim();
	return code !== "" && (await cheatHash(code)) === hash;
}
