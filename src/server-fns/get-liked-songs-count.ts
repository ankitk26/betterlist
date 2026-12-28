import { createServerFn } from "@tanstack/react-start";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { PaginatedItems } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

/** Only the count is needed, so the page type is narrowed to `total`. */
type LikedSongsPage = Pick<PaginatedItems<unknown>, "total">;

export const getLikedSongsCount = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<LikedSongsPage | null>(
			spotify.token,
			"/me/tracks?limit=50",
			null,
		);

		return {
			count: response?.total ?? 0,
		};
	},
);
