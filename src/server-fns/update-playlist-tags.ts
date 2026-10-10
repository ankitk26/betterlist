import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { z } from "zod";
import { playlistTag } from "~/db/app-schema";
import {
	MAX_TAG_LENGTH,
	MAX_TAGS_PER_PLAYLIST,
	normalizePlaylistTags,
} from "~/lib/playlist-tags";
import { getAuthSession } from "./get-auth-session";

export const updatePlaylistTags = createServerFn({ method: "POST" })
	.validator(
		z.object({
			playlistId: z.string(),
			tags: z.array(z.string().max(MAX_TAG_LENGTH)).max(MAX_TAGS_PER_PLAYLIST),
		}),
	)
	.handler(async ({ data: { playlistId, tags } }) => {
		const session = await getAuthSession();
		if (!session) {
			throw new Error("Invalid request");
		}

		const userId = session.user.id;
		const normalizedTags = normalizePlaylistTags(tags);
		const db = drizzle(env.DB);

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
