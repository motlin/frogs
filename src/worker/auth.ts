// Sign-in for Frogs, with Better Auth. A player signs in by an emailed link, which also creates their account on first
// use. Once signed in they can add a username and password for computers where email is a hassle. There is no
// password sign-up, so every account belongs to someone who opened an email sent to it.

import {betterAuth, type BetterAuthOptions, type DBAdapter} from "better-auth";
import {isAPIError} from "better-auth/api";
import {captcha, magicLink, username} from "better-auth/plugins";
import {magicLinkEmail, type Email} from "./email.ts";

interface AuthConfig
{
	baseURL: string;
	secret: string;
	/** A Better Auth database adapter: Drizzle on D1 in the Worker, the memory adapter in tests. */
	database: (options: BetterAuthOptions) => DBAdapter;
	sendEmail: (email: Email) => Promise<void>;
	/** Turnstile's secret, which every emailed link needs a token for. Only the browser tests leave it out. */
	turnstileSecret?: string | undefined;
	/** Where to check Turnstile tokens; only the browser tests point this away from Cloudflare. */
	siteVerifyURL?: string | undefined;
}

const MIN_PASSWORD = 6;
const MAX_PASSWORD = 128;
const MAGIC_LINK_MINUTES = 15;
const FRESH_SESSION_MS = 24 * 60 * 60 * 1000;

export function createAuth(config: AuthConfig)
{
	return betterAuth(
		{
			baseURL: config.baseURL,
			basePath: "/api/auth",
			secret: config.secret,
			database: config.database,
			trustedOrigins: [config.baseURL],
			emailAndPassword:
			{
				enabled: true,
				disableSignUp: true,
				minPasswordLength: MIN_PASSWORD,
				maxPasswordLength: MAX_PASSWORD,
			},
			rateLimit:
			{
				enabled: true,
				storage: "database",
				customRules:
				{
					"/sign-in/magic-link":
					{
						window: 60,
						max: 3,
					},
					"/sign-in/username":
					{
						window: 60,
						max: 5,
					},
				},
			},
			advanced:
			{
				ipAddress:
				{
					ipAddressHeaders: ["cf-connecting-ip"],
				},
			},
			plugins: [
				username(),
				magicLink(
					{
						expiresIn: MAGIC_LINK_MINUTES * 60,
						sendMagicLink: async ({email, url}, ctx) =>
						{
							const body: unknown = ctx?.body;
							const name =
								typeof body === "object" &&
								body !== null &&
								"name" in body &&
								typeof body.name === "string"
									? body.name
									: "";
							await config.sendEmail(
								{
									to: email,
									...magicLinkEmail(url, name),
								},
							);
						},
					},
				),
				...(config.turnstileSecret === undefined
					? []
					: [
							captcha(
								{
									provider: "cloudflare-turnstile",
									secretKey: config.turnstileSecret,
									endpoints: ["/sign-in/magic-link"],
									siteVerifyURLOverride: config.siteVerifyURL,
								},
							),
						]),
			],
		},
	);
}

export type Auth = ReturnType<typeof createAuth>;

interface Result
{
	ok: boolean;
	status: number;
	message: string;
}

const fail = (status: number, message: string): Result => (
{
	ok: false,
	status,
	message,
});

/**
 * Gives the signed-in player a username and password, or changes them. It needs a session from the last day, so a
 * player who forgot their password signs in by email and picks a new one.
 */
export async function setLogin(
	auth: Auth,
	headers: Headers,
	login:
	{
		username: string;
		password: string;
	},
): Promise<Result>
{
	const session = await auth.api.getSession(
		{
			headers,
		},
	);
	if (!session) return fail(401, "Sign in first.");
	if (Date.now() - session.session.createdAt.getTime() > FRESH_SESSION_MS)
		return fail(403, "Sign in again by email first, then set your password.");
	if (login.password.length < MIN_PASSWORD)
		return fail(400, `Use at least ${MIN_PASSWORD} letters or numbers for the password.`);
	if (login.password.length > MAX_PASSWORD) return fail(400, "That password is too long.");
	try
	{
		await auth.api.updateUser(
			{
				headers,
				body:
				{
					username: login.username,
				},
			},
		);
	}
	catch (error)
	{
		if (isAPIError(error)) return fail(400, error.message);
		throw error;
	}
	const context = await auth.$context;
	const hash = await context.password.hash(login.password);
	if (await context.internalAdapter.findCredentialAccount(session.user.id))
		await context.internalAdapter.updatePassword(session.user.id, hash);
	else
		await auth.api.setPassword(
			{
				headers,
				body:
				{
					newPassword: login.password,
				},
			},
		);
	const name = login.username.toLowerCase();
	return {
		ok: true,
		status: 200,
		message: `Saved. Sign in with ${name} and your password on any computer.`,
	};
}
