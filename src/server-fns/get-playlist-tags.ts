import { playlistTag } from "@schema";
import { createServerFn } from "@tanstack/react-start";
import { asc, eq } from "drizzle-orm";
import { db } from "void/db";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getPlaylistTags = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const rows = await db
			.select({
				playlistId: playlistTag.playlistId,
				tag: playlistTag.tag,
			})
			.from(playlistTag)
			.where(eq(playlistTag.userId, spotify.userId))
			.orderBy(asc(playlistTag.tag));

		const tagsByPlaylist: Record<string, string[]> = {};
		for (const row of rows) {
			tagsByPlaylist[row.playlistId] = [
				...(tagsByPlaylist[row.playlistId] ?? []),
				row.tag,
			];
		}

		return tagsByPlaylist;
	},
);
