import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr, spotifySend } from "~/lib/spotify.server";
import type { PaginatedItems, Track } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

/** Page narrowed via `fields=total,items(track(uri,name))`. */
type PlaylistItemsPage = Pick<
	PaginatedItems<{ track: Pick<Track, "name" | "uri"> | null }>,
	"items" | "total"
>;

const PAGE_SIZE = 100;

export const removePlaylistRange = createServerFn({ method: "POST" })
	.validator(
		z.object({
			playlistId: spotifyIdSchema,
			from: z.number().int().min(1),
			to: z.number().int().min(1),
		}),
	)
	.handler(async ({ data: { playlistId, from, to } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		if (to < from) {
			throw new Error("The end row must be after the start row");
		}

		const rows: { uri: string | null; name: string }[] = [];
		let total = Number.POSITIVE_INFINITY;

		while (rows.length < total) {
			const query = new URLSearchParams({
				offset: String(rows.length),
				limit: String(PAGE_SIZE),
				fields: "total,items(track(uri,name))",
			});

			const page = await spotifyGetOr<PlaylistItemsPage | null>(
				spotify.token,
				`/playlists/${playlistId}/items?${query}`,
				null,
			);

			if (!page) {
				throw new Error("Something went wrong");
			}

			total = page.total;
			if (page.items.length === 0) {
				break;
			}

			for (const item of page.items) {
				rows.push({
					uri: item.track?.uri ?? null,
					name: item.track?.name ?? "Unavailable track",
				});
			}
		}

		if (to > rows.length) {
			throw new Error(`This playlist only has ${rows.length} tracks`);
		}

		const target = rows.slice(from - 1, to);
		const targetUris = new Set<string>();
		for (const row of target) {
			if (row.uri === null) {
				throw new Error(
					"This range includes unavailable tracks, which can't be removed by row",
				);
			}
			targetUris.add(row.uri);
		}

		// Spotify removes by track URI, so every copy of a track is deleted.
		// Refuse the range if any of its tracks also appear outside it.
		const conflict = rows.find(
			(row, index) =>
				(index < from - 1 || index >= to) &&
				row.uri !== null &&
				targetUris.has(row.uri),
		);
		if (conflict) {
			throw new Error(
				`"${conflict.name}" also appears outside rows ${from}–${to}, so it can't be removed by row`,
			);
		}

		const uris = [...targetUris];
		for (let i = 0; i < uris.length; i += PAGE_SIZE) {
			await spotifySend(spotify.token, `/playlists/${playlistId}/items`, {
				method: "DELETE",
				body: {
					items: uris.slice(i, i + PAGE_SIZE).map((uri) => ({ uri })),
				},
			});
		}

		return { removed: target.length };
	});
