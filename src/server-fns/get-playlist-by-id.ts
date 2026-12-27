import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Playlist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getPlaylistById = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: playlistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/playlists/${playlistId}`;

		const { data: responseData, error } = await betterFetch<Playlist>(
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
			return null;
		}

		const playlist = {
			...responseData,
			tracks: [],
			count: responseData.tracks.total,
		};

		return playlist;
	});
