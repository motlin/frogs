import {memoryAdapter} from "@better-auth/memory-adapter";
import {afterEach, expect, it, vi} from "vite-plus/test";
import {createAuth, setLogin} from "../../src/worker/auth.ts";
import {magicLinkEmail} from "../../src/worker/email.ts";

const BASE = "https://frogs.test";
const SITEVERIFY = "https://siteverify.test/";

afterEach(() =>
{
	vi.unstubAllGlobals();
});

function setup()
{
	const sent:
	{
		to: string;
		subject: string;
		text: string;
		html: string;
	}[] = [];
	const auth = createAuth(
		{
			baseURL: BASE,
			secret: "a-test-secret-that-is-long-enough-for-better-auth",
			database: memoryAdapter(
				{
					user: [],
					session: [],
					account: [],
					verification: [],
					rateLimit: [],
				},
			),
			sendEmail: async (message) =>
			{
				sent.push(message);
				return Promise.resolve();
			},
			turnstileSecret: "test-secret",
			siteVerifyURL: SITEVERIFY,
		},
	);
	vi.stubGlobal("fetch", async (input: RequestInfo | URL) =>
	{
		const url = input instanceof Request ? input.url : String(input);
		return Promise.resolve(
			Response.json(
				{
					success: url === SITEVERIFY,
					hostname: "frogs.test",
				},
			),
		);
	});
	return {
		auth,
		sent,
	};
}

const post = async (
	auth: ReturnType<typeof createAuth>,
	path: string,
	body: unknown,
	headers: Record<string, string> = {},
) =>
	auth.handler(
		new Request(
			`${BASE}/api/auth${path}`,
			{
				method: "POST",
				headers:
				{
					"content-type": "application/json",
					origin: BASE,
					...headers,
				},
				body: JSON.stringify(body),
			},
		),
	);

const cookieOf = (response: Response) =>
	response.headers
		.getSetCookie()
		.map((c) => c.split(";")[0])
		.join("; ");

it("signs in by an emailed link, which needs a Turnstile token to send", async () =>
{
	const {auth, sent} = setup();
	const refused = await post(
		auth,
		"/sign-in/magic-link",
		{
			email: "ann@example.com",
			name: "Ann",
			callbackURL: "/",
		},
	);
	const accepted = await post(
		auth,
		"/sign-in/magic-link",
		{
			email: "ann@example.com",
			name: "Ann",
			callbackURL: "/",
		},
		{
			"x-captcha-response": "token",
		},
	);
	const link = /https:\/\/frogs\.test\/api\/auth\/magic-link\/verify\?token=[^\s"]+/.exec(sent[0]?.text ?? "")?.[0];
	const verified = await auth.handler(new Request(link ?? `${BASE}/missing`));
	const session = await auth.api.getSession(
		{
			headers: new Headers(
				{
					cookie: cookieOf(verified),
				},
			),
		},
	);
	expect(
		{
			refused: refused.status,
			accepted: accepted.status,
			emails: sent.map((m) => [m.to, m.subject]),
			verified: [verified.status, verified.headers.get("location")],
			user: [session?.user.email, session?.user.name, session?.user.emailVerified],
		},
	).toEqual(
		{
			refused: 400,
			accepted: 200,
			emails: [["ann@example.com", "Your Frogs sign-in link"]],
			verified: [302, "https://frogs.test/"],
			user: ["ann@example.com", "Ann", true],
		},
	);
});

it("lets a signed-in player add a username and password, then sign in with them; nobody signs up with a password", async () =>
{
	const {auth, sent} = setup();
	await post(
		auth,
		"/sign-in/magic-link",
		{
			email: "bo@example.com",
			name: "Bo",
			callbackURL: "/",
		},
		{
			"x-captcha-response": "t",
		},
	);
	const link = /https:\/\/frogs\.test\/[^\s"]+/.exec(sent[0]?.text ?? "")?.[0] ?? "";
	const cookie = cookieOf(await auth.handler(new Request(link)));
	const short = await setLogin(
		auth,
		new Headers(
			{
				cookie,
			},
		),
		{
			username: "bo_frog",
			password: "abc",
		},
	);
	const saved = await setLogin(
		auth,
		new Headers(
			{
				cookie,
			},
		),
		{
			username: "bo_frog",
			password: "lily-pad-7",
		},
	);
	const changed = await setLogin(
		auth,
		new Headers(
			{
				cookie,
			},
		),
		{
			username: "bo_frog",
			password: "lily-pad-8",
		},
	);
	const signedOut = await setLogin(
		auth,
		new Headers(),
		{
			username: "bo_frog",
			password: "lily-pad-9",
		},
	);
	const oldPassword = await post(
		auth,
		"/sign-in/username",
		{
			username: "bo_frog",
			password: "lily-pad-7",
		},
	);
	const signIn = await post(
		auth,
		"/sign-in/username",
		{
			username: "BO_FROG",
			password: "lily-pad-8",
		},
	);
	const signUp = await post(
		auth,
		"/sign-up/email",
		{
			email: "cy@example.com",
			name: "Cy",
			password: "lily-pad-7",
		},
		{
			"x-captcha-response": "t",
		},
	);
	const session = await auth.api.getSession(
		{
			headers: new Headers(
				{
					cookie: cookieOf(signIn),
				},
			),
		},
	);
	expect(
		{
			short,
			saved,
			changed,
			signedOut,
			oldPassword: oldPassword.status,
			signIn: signIn.status,
			signUp: signUp.status,
			user: session?.user.username,
		},
	).toEqual(
		{
			short:
			{
				ok: false,
				status: 400,
				message: "Use at least 6 letters or numbers for the password.",
			},
			saved:
			{
				ok: true,
				status: 200,
				message: "Saved. Sign in with bo_frog and your password on any computer.",
			},
			changed:
			{
				ok: true,
				status: 200,
				message: "Saved. Sign in with bo_frog and your password on any computer.",
			},
			signedOut:
			{
				ok: false,
				status: 401,
				message: "Sign in first.",
			},
			oldPassword: 401,
			signIn: 200,
			signUp: 400,
			user: "bo_frog",
		},
	);
});

it("writes the sign-in email as text and HTML, with the player's name escaped", () =>
{
	const email = magicLinkEmail("https://frogs.test/api/auth/magic-link/verify?token=abc&callbackURL=/", "<Ann>");
	expect(
		{
			subject: email.subject,
			text: email.text.includes("https://frogs.test/api/auth/magic-link/verify?token=abc&callbackURL=/"),
			htmlLink: email.html.includes(
				'href="https://frogs.test/api/auth/magic-link/verify?token=abc&amp;callbackURL=/"',
			),
			escaped: email.html.includes("&lt;Ann&gt;") && !email.html.includes("<Ann>"),
		},
	).toEqual(
		{
			subject: "Your Frogs sign-in link",
			text: true,
			htmlLink: true,
			escaped: true,
		},
	);
});
