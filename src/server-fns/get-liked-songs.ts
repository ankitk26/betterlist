import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export type LikedSongs = {
	total: number;
	items: {
		track: Track;
	}[];
	next: string | null;
};

const PAGE_SIZE = 50;

export const getLikedSongs = createServerFn({ method: "GET" })
	.validator(
		z.object({
			offset: z.number().default(0),
		}),
	)
	.handler(async ({ data: { offset } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<LikedSongs | null>(
			spotify.token,
			`/me/tracks?offset=${offset}&limit=${PAGE_SIZE}`,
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
