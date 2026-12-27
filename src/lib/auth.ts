import { betterAuth } from "better-auth";
import { env as bindings } from "cloudflare:workers";
import { env } from "void/env";

export const auth = betterAuth({
	database: bindings.DB,
	secret: env.BETTER_AUTH_SECRET,
	baseURL: env.BETTER_AUTH_URL,
	session: {
		expiresIn: 60 * 60 * 24 * 7, // 7 days
		updateAge: 60 * 60 * 24, // 1 day (every 1 day the session expiration is updated)
		cookieCache: {
			enabled: true,
			maxAge: 10 * 60, // cache duration in seconds
		},
	},

	// D1-backed so the counter is shared across Worker isolates.
	// Stricter special rules for sign-in paths still apply (3 per 10s).
	rateLimit: {
		enabled: true,
		window: 60,
		max: 10,
		storage: "database",
	},

	socialProviders: {
		spotify: {
			clientId: env.SPOTIFY_CLIENT_ID,
			clientSecret: env.SPOTIFY_CLIENT_SECRET,
			scope: [
				"user-read-recently-played",
				"user-read-playback-state",
				"user-top-read",
				"user-modify-playback-state",
				"user-read-currently-playing",
				"user-follow-read",
				"user-follow-modify",
				"playlist-read-private",
				"user-read-email",
				"user-read-private",
				"user-library-read",
				"user-library-modify",
				"playlist-read-collaborative",
				"playlist-modify-public",
				"playlist-modify-private",
			],
		},
	},

	// databaseHooks: {
	// 	account: {
	// 		create: {
	// 			before: async (account) => {
	// 				console.log("[creating an account from hooks]", account);
	// 				return { data: account };
	// 			},
	// 		},
	// 	},
	// },
});
