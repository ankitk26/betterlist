import { createServerFn } from "@tanstack/react-start";
import { getSpotifyContext } from "./get-spotify-context.server";

/**
 * Client-facing session for UI display (name, image, accountId).
 * Never includes Spotify tokens.
 */
export const getAuthSession = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			return null;
		}

		return {
			user: {
				id: spotify.user.id,
				name: spotify.user.name,
				email: spotify.user.email,
				image: spotify.user.image,
				accountId: spotify.accountId,
			},
			expiresAt: spotify.expiresAt,
		};
	},
);
