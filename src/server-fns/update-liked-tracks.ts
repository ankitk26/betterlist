import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifySend } from "~/lib/spotify.server";
import { getSpotifyContext } from "./get-spotify-context.server";

export const updateLikedTracks = createServerFn({ method: "POST" })
	.validator(
		z.object({
			trackIds: z.array(spotifyIdSchema),
			action: z.enum(["ADD", "DELETE"]),
		}),
	)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		if (data.trackIds.length === 0) {
			throw new Error("Need tracks");
		}

		// Process tracks in batches of 50 (Spotify's max per request)
		const batchSize = 50;
		const trackBatches = [];

		for (let i = 0; i < data.trackIds.length; i += batchSize) {
			trackBatches.push(data.trackIds.slice(i, i + batchSize));
		}

		for (const trackBatch of trackBatches) {
			// Spotify takes the track ids as a query parameter here, not a body
			await spotifySend(
				spotify.token,
				`/me/tracks?ids=${trackBatch.join(",")}`,
				{
					method: data.action === "ADD" ? "PUT" : "DELETE",
				},
			);
		}
	});
