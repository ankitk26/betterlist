import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export type LikedSongs = {
	total: number;
	items: {
		track: Track;
	}[];
	next: string | null;
};

export const getLikedSongsCount = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = "/me/tracks?limit=50";

		const { data: responseData, error } = await betterFetch<LikedSongs>(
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
			return {
				count: 0,
			};
		}

		return {
			count: responseData.total,
		};
	},
);
