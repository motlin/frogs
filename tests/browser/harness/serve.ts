import {execFileSync, spawn} from "node:child_process";
import {mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";

process.title = "frogs-harness";

// Serves dist/ through `wrangler dev` on miniflare, the way Cloudflare serves it, including public/_headers.
// Nothing touches the account. The Worker keeps its rooms, accounts and progress in a new empty folder each run, with
// the D1 migrations applied, so tests never see state left by an earlier run or by `just worker`. E2E=1 keeps sign-in
// emails in /api/e2e/inbox for the tests to read and turns Turnstile off.
const root = resolve(import.meta.dirname, "../../..");
const wrangler = join(root, "node_modules/.bin/wrangler");
const port = process.env["FROGS_PORT"] ?? "4831";
const state = mkdtempSync(join(tmpdir(), "frogs-wrangler-"));
const env =
{
	...process.env,
	CI: "1",
	WRANGLER_SEND_METRICS: "false",
};
execFileSync(
	wrangler,
	["d1", "migrations", "apply", "frogs", "--local", "--persist-to", state],
	{
		cwd: root,
		env,
		stdio: "inherit",
	},
);
const vars =
{
	E2E: "1",
	BETTER_AUTH_URL: `http://127.0.0.1:${port}`,
	BETTER_AUTH_SECRET: "a-browser-test-secret-that-is-long-enough",
};
const dev = spawn(
	wrangler,
	[
		"dev",
		"--port",
		port,
		"--ip",
		"127.0.0.1",
		"--show-interactive-dev-session=false",
		"--persist-to",
		state,
		...Object.entries(vars).flatMap(([name, value]) => ["--var", `${name}:${value}`]),
	],
	{
		cwd: root,
		env,
		stdio: "inherit",
	},
);
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => dev.kill(signal));
dev.on("exit", (code) => process.exit(code ?? 0));
