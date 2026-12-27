import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getArtistTopTracks = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: artistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/artists/${artistId}/top-tracks?market=from_token`;

		const { data: responseData, error } = await betterFetch<{
			tracks: Track[];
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

		return responseData.tracks;
	});
