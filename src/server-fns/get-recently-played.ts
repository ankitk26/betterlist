import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getRecentlyPlayed = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = "/me/player/recently-played?limit=10";

		const { data: responseData, error } = await betterFetch<{
			items: { track: Track }[];
		}>(endpoint, {
			baseURL: SPOTIFY_API_BASE_URL,
			headers: {
				Authorization: `Bearer ${spotify.token}`,
			},
		});

		if (error) {
			console.log(error);
			return [];
		}

		return responseData.items.map((item) => item.track);
	},
);
