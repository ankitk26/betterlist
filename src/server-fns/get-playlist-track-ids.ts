import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import { getSpotifyContext } from "./get-spotify-context.server";

type PlaylistItemsPage = {
	items: { track: { id: string } | null }[];
	total: number;
};

const PAGE_SIZE = 100;

export const getPlaylistTrackIds = createServerFn({ method: "POST" })
	.validator(
		z.object({
			playlistIds: z.array(spotifyIdSchema),
		}),
	)
	.handler(async ({ data: { playlistIds } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const trackIdsByPlaylist: Record<string, string[]> = {};

		for (const playlistId of playlistIds) {
			const trackIds: string[] = [];
			let offset = 0;
			let total = Number.POSITIVE_INFINITY;

			while (offset < total) {
				const query = new URLSearchParams({
					offset: String(offset),
					limit: String(PAGE_SIZE),
					fields: "total,items(track(id))",
				});

				const { data: page, error } = await betterFetch<PlaylistItemsPage>(
					`/playlists/${playlistId}/items?${query}`,
					{
						baseURL: SPOTIFY_API_BASE_URL,
						headers: {
							Authorization: `Bearer ${spotify.token}`,
						},
					},
				);

				if (error) {
					console.error(error);
					throw new Error("Something went wrong");
				}

				total = page.total;
				if (page.items.length === 0) break;

				offset += page.items.length;
				for (const item of page.items) {
					if (item.track) {
						trackIds.push(item.track.id);
					}
				}
			}

			trackIdsByPlaylist[playlistId] = trackIds;
		}

		return trackIdsByPlaylist;
	});
