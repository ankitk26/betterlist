import { primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth-schema";

export const playlistTag = sqliteTable(
	"playlist_tag",
	{
		userId: text("userId")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		playlistId: text("playlistId").notNull(),
		tag: text("tag").notNull(),
		createdAt: text("createdAt").notNull(),
	},
	(table) => [
		primaryKey({ columns: [table.userId, table.playlistId, table.tag] }),
	],
);
