import {spawn} from "node:child_process";
import {mkdtempSync} from "node:fs";
import {tmpdir} from "node:os";
import {join, resolve} from "node:path";

process.title = "frogs-harness";

// Serves dist/ through `wrangler dev` on miniflare, the way Cloudflare serves it, including public/_headers.
// Nothing touches the account. The online Worker keeps its rooms and profiles in a new empty folder each run, so
// tests never see profiles left by an earlier run or by `just worker`.
const root = resolve(import.meta.dirname, "../../..");
const wrangler = join(root, "node_modules/.bin/wrangler");
const port = process.env["FROGS_PORT"] ?? "4831";
const state = mkdtempSync(join(tmpdir(), "frogs-wrangler-"));
const dev = spawn(
	wrangler,
	["dev", "--port", port, "--ip", "127.0.0.1", "--show-interactive-dev-session=false", "--persist-to", state],
	{
		cwd: root,
		env:
		{
			...process.env,
			CI: "1",
			WRANGLER_SEND_METRICS: "false",
		},
		stdio: "inherit",
	},
);
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => dev.kill(signal));
dev.on("exit", (code) => process.exit(code ?? 0));
