import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

const paramSchema = z.object({
	range: z
		.enum(["long_term", "short_term", "medium_term"])
		.default("short_term"),
	limit: z.number().default(50),
});

export type UserTopTracksParams = z.input<typeof paramSchema>;

export const getUserTopTracks = createServerFn({ method: "GET" })
	.validator(paramSchema)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/me/top/tracks?time_range=${data.range}&limit=${data.limit}`;

		const { data: responseData, error } = await betterFetch<{ items: Track[] }>(
			endpoint,
			{
				baseURL: SPOTIFY_API_BASE_URL,
				headers: {
					Authorization: `Bearer ${spotify.token}`,
				},
			},
		);

		if (error) {
			console.log(error);
			return [];
		}

		return responseData.items;
	});
