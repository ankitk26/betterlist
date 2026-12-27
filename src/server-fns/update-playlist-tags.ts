import { playlistTag } from "@schema";
import { createServerFn } from "@tanstack/react-start";
import { and, eq } from "drizzle-orm";
import { db } from "void/db";
import { z } from "zod";
import {
	MAX_TAG_LENGTH,
	MAX_TAGS_PER_PLAYLIST,
	normalizePlaylistTags,
} from "~/lib/playlist-tags";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { getSpotifyContext } from "./get-spotify-context.server";

export const updatePlaylistTags = createServerFn({ method: "POST" })
	.validator(
		z.object({
			playlistId: spotifyIdSchema,
			tags: z.array(z.string().max(MAX_TAG_LENGTH)).max(MAX_TAGS_PER_PLAYLIST),
		}),
	)
	.handler(async ({ data: { playlistId, tags } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const userId = spotify.userId;
		const normalizedTags = normalizePlaylistTags(tags);

		const clearExisting = db
			.delete(playlistTag)
			.where(
				and(
					eq(playlistTag.userId, userId),
					eq(playlistTag.playlistId, playlistId),
				),
			);

		if (normalizedTags.length === 0) {
			await clearExisting;
			return normalizedTags;
		}

		const createdAt = new Date().toISOString();
		await db.batch([
			clearExisting,
			db.insert(playlistTag).values(
				normalizedTags.map((tag) => ({
					userId,
					playlistId,
					tag,
					createdAt,
				})),
			),
		]);

		return normalizedTags;
	});
