import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getArtistTopTracks = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: artistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<{ tracks: Track[] } | null>(
			spotify.token,
			`/artists/${artistId}/top-tracks?market=from_token`,
			null,
		);

		return response?.tracks ?? [];
	});
