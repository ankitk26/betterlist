import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Album, Artist, PaginatedItems, Playlist, Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

const paramSchema = z.object({
	type: z.enum(["artist", "album", "track", "playlist", "all"]).default("all"),
	query: z.string(),
	limit: z.number().default(5),
});

export type SearchItemsParams = z.input<typeof paramSchema>;

type SearchResults = {
	tracks?: PaginatedItems<Track>;
	artists?: PaginatedItems<Artist>;
	albums?: PaginatedItems<Album>;
	playlists?: PaginatedItems<Playlist | null>;
};

const EMPTY_RESULTS = {
	tracks: [],
	artists: [],
	albums: [],
	playlists: [],
};

export const getSearchItems = createServerFn({ method: "GET" })
	.validator(paramSchema)
	.handler(async ({ data }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		let searchType: string = data.type;
		if (data.type === "all") {
			searchType = "album,artist,track,playlist";
		}

		const endpoint = `/search?q=${encodeURIComponent(data.query)}&market=from_token&type=${searchType}&limit=${data.limit}`;

		const response = await spotifyGetOr<SearchResults | null>(
			spotify.token,
			endpoint,
			null,
		);

		if (!response) {
			return EMPTY_RESULTS;
		}

		return {
			tracks: response.tracks?.items ?? [],
			artists: response.artists?.items ?? [],
			albums: response.albums?.items ?? [],
			playlists: response.playlists?.items ?? [],
		};
	});
