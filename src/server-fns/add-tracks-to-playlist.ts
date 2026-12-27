import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import { getSpotifyContext } from "./get-spotify-context.server";

export const addTracksToPlaylist = createServerFn({ method: "POST" })
	.validator(
		z.object({
			trackIds: z.array(spotifyIdSchema),
			playlistIds: z.array(spotifyIdSchema),
		}),
	)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		if (data.playlistIds.length === 0) {
			throw new Error("Need playlists");
		}

		if (data.trackIds.length === 0) {
			throw new Error("Need tracks");
		}

		if (data.playlistIds.length > 5) {
			throw new Error("Can select 5 playlists at a time");
		}

		// Process tracks in batches of 100
		const batchSize = 100;
		const trackBatches = [];

		for (let i = 0; i < data.trackIds.length; i += batchSize) {
			trackBatches.push(data.trackIds.slice(i, i + batchSize));
		}

		for (const playlistId of data.playlistIds) {
			for (const trackBatch of trackBatches) {
				const formattedTrackIds = trackBatch.map(
					(trackId) => `spotify:track:${trackId}`,
				);

				const endpoint = `/playlists/${playlistId}/items`;

				const { error } = await betterFetch(endpoint, {
					method: "POST",
					baseURL: SPOTIFY_API_BASE_URL,
					headers: {
						Authorization: `Bearer ${spotify.token}`,
					},
					body: {
						uris: formattedTrackIds,
					},
				});

				if (error) {
					console.error(error);
					throw new Error("Something went wrong");
				}
			}
		}
	});
