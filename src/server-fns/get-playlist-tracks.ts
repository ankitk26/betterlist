import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

type PlaylistTracksResponse = {
	items: { track: Track }[];
	next: string | null;
	total: number;
};

const PAGE_SIZE = 50;

export const getPlaylistTracks = createServerFn({ method: "GET" })
	.validator(
		z.object({
			playlistId: spotifyIdSchema,
			offset: z.number().default(0),
		}),
	)
	.handler(async ({ data: { playlistId, offset } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/playlists/${playlistId}/items?offset=${offset}&limit=${PAGE_SIZE}`;

		const { data: responseData, error } =
			await betterFetch<PlaylistTracksResponse>(endpoint, {
				baseURL: SPOTIFY_API_BASE_URL,
				headers: {
					Authorization: `Bearer ${spotify.token}`,
				},
			});

		if (error) {
			console.log(error);
			return { tracks: [], nextOffset: null, total: 0 };
		}

		return {
			tracks: responseData.items
				.map((item) => item.track)
				.filter((track) => track !== null),
			nextOffset: responseData.next ? offset + PAGE_SIZE : null,
			total: responseData.total,
		};
	});
