import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifySend } from "~/lib/spotify.server";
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

			await spotifySend(spotify.token, `/playlists/${data.playlistId}/items`, {
				method: "DELETE",
				body: { items: formattedTrackIds },
			});
		}
	});
