import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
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

		const response = await spotifyGetOr<PlaylistTracksResponse | null>(
			spotify.token,
			`/playlists/${playlistId}/items?offset=${offset}&limit=${PAGE_SIZE}`,
			null,
		);

		if (!response) {
			return { tracks: [], nextOffset: null, total: 0 };
		}

		return {
			tracks: response.items
				.map((item) => item.track)
				.filter((track) => track !== null),
			nextOffset: response.next ? offset + PAGE_SIZE : null,
			total: response.total,
		};
	});
