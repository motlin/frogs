// The sign-in box on the setup screen. legacy.js rebuilds the setup screen often, so the box keeps its state here and
// redraws into the new #acct element each time.

import type {AccountHandle} from "./account.ts";

const VIEWS = ["closed", "email", "password", "sent", "login"] as const;
type View = (typeof VIEWS)[number];
const isView = (name: string | undefined): name is View => (VIEWS as readonly (string | undefined)[]).includes(name);

interface Turnstile
{
	render(
		element: HTMLElement,
		options:
		{
			sitekey: string;
			callback: (token: string) => void;
		},
	): string;
	reset(widget: string): void;
}

let view: View = "closed";
let note = "";
let busy = false;
let captcha = "";
let siteKey: Promise<string> | null = null;

const ENTITIES: Record<string, string> =
{
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};
const esc = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c] ?? c);

/** The Turnstile site key, or "" when the server checks no tokens (only in the browser tests). */
async function fetchSiteKey(): Promise<string>
{
	try
	{
		const config: unknown = await (await fetch("/api/config")).json().catch(() => null);
		const key = new Map<string, unknown>(
			typeof config === "object" && config !== null ? Object.entries(config) : [],
		).get("turnstileSiteKey");
		return typeof key === "string" ? key : "";
	}
	catch
	{
		return "";
	}
}
const loadSiteKey = async () => (siteKey ??= fetchSiteKey());

const isTurnstile = (api: unknown): api is Turnstile =>
	typeof api === "object" && api !== null && "render" in api && typeof api.render === "function";

let turnstile: Promise<Turnstile> | null = null;
async function loadTurnstile(): Promise<Turnstile>
{
	turnstile ??= new Promise<Turnstile>((resolve, reject) =>
	{
		const script = document.createElement("script");
		script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
		script.async = true;
		script.addEventListener("load", () =>
		{
			const api: unknown = Reflect.get(window, "turnstile");
			if (isTurnstile(api)) resolve(api);
			else reject(new Error("Turnstile did not load"));
		});
		script.addEventListener("error", () =>
		{
			reject(new Error("Turnstile did not load"));
		});
		document.head.append(script);
	});
	return turnstile;
}

async function showCaptcha(box: HTMLElement): Promise<void>
{
	captcha = "";
	const key = await loadSiteKey();
	if (!key)
	{
		captcha = "none";
		return;
	}
	try
	{
		(await loadTurnstile()).render(
			box,
			{
				sitekey: key,
				callback: (token) => (captcha = token),
			},
		);
	}
	catch
	{
		note = "The robot check didn't load. Check your connection and try again.";
	}
}

function html(account: AccountHandle, defaultName: string): string
{
	const me = account.account();
	const msg = `<p class="lbl acct-note" role="status">${esc(note)}</p>`;
	if (me)
	{
		if (view === "login")
			return `<form class="acct-form" data-form="login"><p class="lbl">Pick a username and password to sign in on computers without your email.</p>
      <input class="nm2" name="username" value="${esc(me.username ?? "")}" placeholder="Username" autocomplete="username" maxlength="30" aria-label="Username" required>
      <input class="nm2" name="password" type="password" placeholder="Password (6 or more)" autocomplete="new-password" aria-label="New password" required>
      <div class="bankline"><button class="btn sm" ${busy ? "disabled" : ""}>Save</button><button class="btn sm alt" type="button" data-view="closed">Cancel</button></div>${msg}</form>`;
		return `<p class="lbl">Signed in as <b>${esc(me.name)}</b>${me.username ? ` (${esc(me.username)})` : ""}. ${esc(me.name)}'s frogs and points follow them to any computer.</p>
    <div class="bankline"><button class="btn sm alt" type="button" data-view="login">${me.username ? "Change password" : "Add a username and password"}</button><button class="btn sm alt" type="button" data-act="signout">Sign out</button></div>${msg}`;
	}
	if (view === "email")
		return `<form class="acct-form" data-form="email"><p class="lbl">We'll email you a link. Open it on this computer to sign in.</p>
      <input class="nm2" name="name" value="${esc(defaultName)}" placeholder="Your name" maxlength="12" aria-label="Your name in the game" required>
      <input class="nm2" name="email" type="email" placeholder="Email" autocomplete="email" aria-label="Email" required>
      <div class="acct-captcha"></div>
      <div class="bankline"><button class="btn sm" ${busy ? "disabled" : ""}>Email me a link</button><button class="btn sm alt" type="button" data-view="closed">Cancel</button></div>
      <p class="lbl"><button class="acct-link" type="button" data-view="password">Use a username and password instead</button></p>${msg}</form>`;
	if (view === "password")
		return `<form class="acct-form" data-form="password">
      <input class="nm2" name="username" placeholder="Username" autocomplete="username" aria-label="Username" required>
      <input class="nm2" name="password" type="password" placeholder="Password" autocomplete="current-password" aria-label="Password" required>
      <div class="bankline"><button class="btn sm" ${busy ? "disabled" : ""}>Sign in</button><button class="btn sm alt" type="button" data-view="closed">Cancel</button></div>
      <p class="lbl"><button class="acct-link" type="button" data-view="email">Email me a link instead</button></p>${msg}</form>`;
	if (view === "sent")
		return `${msg}<div class="bankline"><button class="btn sm alt" type="button" data-view="email">Send another link</button></div>`;
	return `<p class="lbl">Sign in to keep your frogs and points on any computer.</p><div class="bankline"><button class="btn sm alt" type="button" data-view="email">Sign in</button></div>${msg}`;
}

const value = (form: HTMLFormElement, name: string) =>
{
	const field = form.elements.namedItem(name);
	return field instanceof HTMLInputElement ? field.value.trim() : "";
};

/** Sends a sign-in box form, and returns the view and message to show next. */
async function submit(account: AccountHandle, form: HTMLFormElement): Promise<[View, string]>
{
	const kind = form.dataset["form"];
	if (kind === "email")
	{
		// The form can be sent before showCaptcha hears back from /api/config; without a site key there's nothing to wait for.
		if (!captcha && !(await loadSiteKey())) captcha = "none";
		if (!captcha) return ["email", "Wait for the robot check to finish, then try again."];
		const result = await account.requestLink(value(form, "name"), value(form, "email"), captcha);
		return [result.ok ? "sent" : "email", result.message];
	}
	if (kind === "password")
	{
		const result = await account.signInWithPassword(value(form, "username"), value(form, "password"));
		return [result.ok ? "closed" : "password", result.message];
	}
	const result = await account.setLogin(value(form, "username"), value(form, "password"));
	return [result.ok ? "closed" : "login", result.message];
}

/** Draws the sign-in box into `element` and handles its buttons and forms. */
export function mountAccountUI(element: HTMLElement | null, account: AccountHandle, defaultName: () => string): void
{
	if (!element) return;
	const draw = () =>
	{
		element.innerHTML = html(account, defaultName());
		const box = element.querySelector<HTMLElement>(".acct-captcha");
		if (box) void showCaptcha(box);
	};
	const go = (next: View, text = "") =>
	{
		view = next;
		note = text;
		draw();
	};
	// The game starts on Enter and Space anywhere on the setup screen; typing here mustn't.
	element.addEventListener("keydown", (event) =>
	{
		event.stopPropagation();
	});
	element.addEventListener("click", (event) =>
	{
		const target =
			event.target instanceof Element ? event.target.closest<HTMLElement>("[data-view],[data-act]") : null;
		const next = target?.dataset["view"];
		if (isView(next)) go(next);
		else if (target?.dataset["act"] === "signout")
			void (async () =>
			{
				await account.signOut();
				go("closed");
			})();
	});
	element.addEventListener("submit", (event) =>
	{
		event.preventDefault();
		const form = event.target;
		if (!(form instanceof HTMLFormElement) || busy) return;
		busy = true;
		void (async () =>
		{
			let next: [View, string];
			try
			{
				next = await submit(account, form);
			}
			catch
			{
				next = [view, "That didn't work. Try again."];
			}
			busy = false;
			go(...next);
		})();
	});
	draw();
}
