import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Artist, PaginatedItems } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

const paramSchema = z.object({
	range: z
		.enum(["long_term", "short_term", "medium_term"])
		.default("short_term"),
	limit: z.number().default(50),
});

export type UserTopArtistsParams = z.input<typeof paramSchema>;

export const getUserTopArtists = createServerFn({ method: "GET" })
	.validator(paramSchema)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<PaginatedItems<Artist> | null>(
			spotify.token,
			`/me/top/artists?time_range=${data.range}&limit=${data.limit}`,
			null,
		);

		return response?.items ?? [];
	});
