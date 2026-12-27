import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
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
			const endpoint = `/me/tracks`;

			const { error } = await betterFetch(endpoint, {
				method: data.action === "ADD" ? "PUT" : "DELETE",
				baseURL: SPOTIFY_API_BASE_URL,
				headers: {
					Authorization: `Bearer ${spotify.token}`,
				},
				query: {
					ids: trackBatch.join(","),
				},
			});

			if (error) {
				console.error(error);
				throw new Error("Something went wrong");
			}
		}
	});
