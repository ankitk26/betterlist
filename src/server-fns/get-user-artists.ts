import { createServerFn } from "@tanstack/react-start";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Artist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getUserArtists = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<{
			artists: { items: Artist[] };
		} | null>(spotify.token, "/me/following?type=artist&limit=50", null);

		return response?.artists.items ?? [];
	},
);
