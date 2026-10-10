import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { asc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/d1";
import { playlistTag } from "~/db/app-schema";
import { getAuthSession } from "./get-auth-session";

export const getPlaylistTags = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await getAuthSession();
		if (!session) {
			throw new Error("Invalid request");
		}

		const db = drizzle(env.DB);

		const rows = await db
			.select({
				playlistId: playlistTag.playlistId,
				tag: playlistTag.tag,
			})
			.from(playlistTag)
			.where(eq(playlistTag.userId, session.user.id))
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
