import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Album, PaginatedItems } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

/** Merged albums + singles, sorted by release date (most recent first). */
export const getArtistDiscography = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: artistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const [albums, singles] = await Promise.all([
			spotifyGetOr<PaginatedItems<Album> | null>(
				spotify.token,
				`/artists/${artistId}/albums?include_groups=album`,
				null,
			),
			spotifyGetOr<PaginatedItems<Album> | null>(
				spotify.token,
				`/artists/${artistId}/albums?include_groups=single`,
				null,
			),
		]);

		return [...(albums?.items ?? []), ...(singles?.items ?? [])].sort(
			(a, b) =>
				new Date(b.release_date).getTime() - new Date(a.release_date).getTime(),
		);
	});
