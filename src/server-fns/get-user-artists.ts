import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Artist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getUserArtists = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = "/me/following?type=artist&limit=50";

		const { data: responseData, error } = await betterFetch<{
			artists: { items: Artist[] };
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

		return responseData.artists.items;
	},
);
