import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { PaginatedItems, Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

const paramSchema = z.object({
	range: z
		.enum(["long_term", "short_term", "medium_term"])
		.default("short_term"),
	limit: z.number().default(50),
});

export type UserTopTracksParams = z.input<typeof paramSchema>;

export const getUserTopTracks = createServerFn({ method: "GET" })
	.validator(paramSchema)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<PaginatedItems<Track> | null>(
			spotify.token,
			`/me/top/tracks?time_range=${data.range}&limit=${data.limit}`,
			null,
		);

		return response?.items ?? [];
	});
