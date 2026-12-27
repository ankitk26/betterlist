import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Album } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getArtistDiscography = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: artistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const albumsEndpoint = `/artists/${artistId}/albums?include_groups=album`;
		const singlesEndpoint = `/artists/${artistId}/albums?include_groups=single`;

		const { data: albumData, error: albumError } = await betterFetch<{
			items: Album[];
		}>(albumsEndpoint, {
			baseURL: SPOTIFY_API_BASE_URL,
			headers: {
				Authorization: `Bearer ${spotify.token}`,
			},
		});

		const { data: singleData, error: singleError } = await betterFetch<{
			items: Album[];
		}>(singlesEndpoint, {
			baseURL: SPOTIFY_API_BASE_URL,
			headers: {
				Authorization: `Bearer ${spotify.token}`,
			},
		});

		if (albumError) {
			console.log(albumError);
		}

		if (singleError) {
			console.log(singleError);
		}

		const albums = albumData?.items;
		const singles = singleData?.items;

		// Merge albums and singles
		const merged = [
			...(Array.isArray(albums) ? albums : []),
			...(Array.isArray(singles) ? singles : []),
		];

		// Sort by release_date in descending order (most recent first)
		merged.sort((a, b) => {
			// Convert release_date to Date objects for accurate comparison
			const dateA = new Date(a.release_date);
			const dateB = new Date(b.release_date);
			return dateB.getTime() - dateA.getTime();
		});

		return merged;
	});
