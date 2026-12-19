import {defineConfig} from "drizzle-kit";

// Generates the D1 migrations in migrations/ from the Better Auth tables; `wrangler d1 migrations apply` runs them.
export default defineConfig(
	{
		dialect: "sqlite",
		schema: "./src/worker/db/schema.ts",
		out: "./migrations",
	},
);
