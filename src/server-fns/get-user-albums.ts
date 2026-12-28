import { createServerFn } from "@tanstack/react-start";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Album, PaginatedItems } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getUserAlbums = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<PaginatedItems<{
			album: Album;
		}> | null>(spotify.token, "/me/albums?market=from_token&limit=50", null);

		return response?.items ?? [];
	},
);
