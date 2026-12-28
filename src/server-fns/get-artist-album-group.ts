import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Album, PaginatedItems } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

const paramSchema = z.object({
	artistId: spotifyIdSchema,
	group: z.enum(["album", "single", "compilation", "appears_on"]),
});

export type ArtistAlbumGroupParams = z.input<typeof paramSchema>;

/**
 * Fetches one group of an artist's albums from Spotify
 * (`include_groups=album|single|compilation|appears_on`).
 */
export const getArtistAlbumGroup = createServerFn({ method: "GET" })
	.validator(paramSchema)
	.handler(async ({ data: { artistId, group } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<PaginatedItems<Album> | null>(
			spotify.token,
			`/artists/${artistId}/albums?include_groups=${group}`,
			null,
		);

		return response?.items ?? [];
	});
