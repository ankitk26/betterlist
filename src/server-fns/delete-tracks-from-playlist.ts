import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import { getSpotifyContext } from "./get-spotify-context.server";

export const deleteTracksFromPlaylist = createServerFn({ method: "POST" })
	.validator(
		z.object({
			trackIds: z.array(spotifyIdSchema),
			playlistId: spotifyIdSchema,
		}),
	)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		if (!data.playlistId) {
			throw new Error("Need playlist");
		}

		if (data.trackIds.length === 0) {
			throw new Error("Need tracks");
		}

		// Process tracks in batches of 100
		const batchSize = 100;
		const trackBatches = [];

		for (let i = 0; i < data.trackIds.length; i += batchSize) {
			trackBatches.push(data.trackIds.slice(i, i + batchSize));
		}

		for (const trackBatch of trackBatches) {
			const formattedTrackIds = trackBatch.map((trackId) => ({
				uri: `spotify:track:${trackId}`,
			}));

			const endpoint = `/playlists/${data.playlistId}/items`;

			const { error } = await betterFetch(endpoint, {
				method: "DELETE",
				baseURL: SPOTIFY_API_BASE_URL,
				headers: {
					Authorization: `Bearer ${spotify.token}`,
				},
				body: {
					items: formattedTrackIds,
				},
			});

			if (error) {
				console.error(error);
				throw new Error("Something went wrong");
			}
		}
	});
