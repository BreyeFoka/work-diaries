import dotenv from "dotenv";

dotenv.config({
	path: "../../apps/server/.env",
});

import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import ws from "ws";
import * as authSchema from "./schema/auth";
import * as postsSchema from "./schema/posts";

neonConfig.webSocketConstructor = ws;

// To work in edge environments (Cloudflare Workers, Vercel Edge, etc.), enable querying over fetch
// neonConfig.poolQueryViaFetch = true

const sql = neon(process.env.DATABASE_URL || "");
export const db = drizzle(sql, { schema: { ...authSchema, ...postsSchema } });

// Export all schema tables and types
export * from "./schema/auth";
export * from "./schema/posts";
