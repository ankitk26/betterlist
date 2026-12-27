import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Album } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getAlbumById = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: albumId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/albums/${albumId}`;

		const { data: responseData, error } = await betterFetch<Album>(endpoint, {
			baseURL: SPOTIFY_API_BASE_URL,
			headers: {
				Authorization: `Bearer ${spotify.token}`,
			},
		});

		if (error) {
			console.log(error);
			return null;
		}

		return responseData;
	});
