import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Playlist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getPlaylistById = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: playlistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<Playlist | null>(
			spotify.token,
			`/playlists/${playlistId}`,
			null,
		);

		if (!response) {
			return null;
		}

		return {
			...response,
			tracks: [],
			count: response.tracks.total,
		};
	});
