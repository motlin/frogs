// The sign-in email Frogs sends, as plain text and HTML.

export interface Email
{
	to: string;
	subject: string;
	text: string;
	html: string;
}

const ENTITIES: Record<string, string> =
{
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};
const escapeHTML = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

/** The subject and body of the email with a player's sign-in link. */
export function magicLinkEmail(url: string, name: string): Omit<Email, "to">
{
	const who = name ? `Hi ${name}! ` : "";
	return {
		subject: "Your Frogs sign-in link",
		text: `${who}Open this link to sign in to Frogs. It works once, for 15 minutes:\n\n${url}\n\nIf you didn't ask to sign in, you can ignore this email.`,
		html: `<p>${escapeHTML(who)}Tap the button to sign in to Frogs. It works once, for 15 minutes.</p><p><a href="${escapeHTML(url)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#2f7d32;color:#fff;font-weight:bold;text-decoration:none">Sign in to Frogs</a></p><p>If you didn't ask to sign in, you can ignore this email.</p>`,
	};
}
