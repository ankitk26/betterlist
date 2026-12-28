import { createServerFn } from "@tanstack/react-start";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { PaginatedItems, Playlist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getUserPlaylists = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<PaginatedItems<Playlist> | null>(
			spotify.token,
			"/me/playlists",
			null,
		);

		return response?.items ?? [];
	},
);
