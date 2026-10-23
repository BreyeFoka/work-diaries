import { db } from "@Work-diaries/db";
import * as schema from "@Work-diaries/db/schema/auth";
import { type BetterAuthOptions, betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

const isProduction = process.env.NODE_ENV === "production";

const socialProviders = {
	...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
		? {
				github: {
					clientId: process.env.GITHUB_CLIENT_ID,
					clientSecret: process.env.GITHUB_CLIENT_SECRET,
				},
			}
		: {}),
	...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
		? {
				google: {
					clientId: process.env.GOOGLE_CLIENT_ID,
					clientSecret: process.env.GOOGLE_CLIENT_SECRET,
					prompt: "select_account" as const,
				},
			}
		: {}),
};

const trustedOrigins = [
	process.env.CORS_ORIGIN,
	process.env.WEB_URL,
	process.env.NEXT_PUBLIC_WEB_URL,
].filter(Boolean) as string[];

export const auth = betterAuth<BetterAuthOptions>({
	baseURL: process.env.BETTER_AUTH_URL,
	database: drizzleAdapter(db, {
		provider: "pg",

		schema: schema,
	}),
	trustedOrigins,
	emailAndPassword: {
		enabled: true,
		sendResetPassword: async ({ user, url }) => {
			// Replace this with your email provider integration in production.
			console.info(`[Auth] Password reset link for ${user.email}: ${url}`);
		},
		onPasswordReset: async ({ user }) => {
			console.info(`[Auth] Password updated for ${user.email}`);
		},
	},
	socialProviders,
	advanced: {
		defaultCookieAttributes: {
			sameSite: isProduction ? "none" : "lax",
			secure: isProduction,
			httpOnly: true,
		},
	},
});
