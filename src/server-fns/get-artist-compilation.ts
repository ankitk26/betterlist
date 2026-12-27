import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Album } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getArtistCompilation = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: artistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/artists/${artistId}/albums?include_groups=compilation`;

		const { data: responseData, error } = await betterFetch<{
			items: Album[];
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
	});
