import { defineEnv, string, url } from "void/env";

export default defineEnv({
	// Better Auth (values live in the remote secret store / local .env)
	BETTER_AUTH_URL: url(),
	BETTER_AUTH_SECRET: string(),

	// Spotify OAuth
	SPOTIFY_CLIENT_ID: string(),
	SPOTIFY_CLIENT_SECRET: string(),

	// Dev tooling
	NGROK_AUTHTOKEN: string().optional(),
});
