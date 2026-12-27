import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Playlist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getUserPlaylists = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = "/me/playlists";

		const { data: responseData, error } = await betterFetch<{
			items: Playlist[];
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

		return responseData.items;
	},
);
