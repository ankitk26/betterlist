import {
	integer,
	primaryKey,
	sqliteTable,
	text,
} from "drizzle-orm/sqlite-core";

// Better Auth tables (source of truth for @better-auth/cli generate)

export const user = sqliteTable("user", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	emailVerified: integer("emailVerified", { mode: "boolean" }).notNull(),
	image: text("image"),
	createdAt: text("createdAt").notNull(),
	updatedAt: text("updatedAt").notNull(),
});

export const session = sqliteTable("session", {
	id: text("id").primaryKey(),
	expiresAt: text("expiresAt").notNull(),
	token: text("token").notNull().unique(),
	createdAt: text("createdAt").notNull(),
	updatedAt: text("updatedAt").notNull(),
	ipAddress: text("ipAddress"),
	userAgent: text("userAgent"),
	userId: text("userId")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
	id: text("id").primaryKey(),
	accountId: text("accountId").notNull(),
	providerId: text("providerId").notNull(),
	userId: text("userId")
		.notNull()
		.references(() => user.id, { onDelete: "cascade" }),
	accessToken: text("accessToken"),
	refreshToken: text("refreshToken"),
	idToken: text("idToken"),
	accessTokenExpiresAt: text("accessTokenExpiresAt"),
	refreshTokenExpiresAt: text("refreshTokenExpiresAt"),
	scope: text("scope"),
	password: text("password"),
	createdAt: text("createdAt").notNull(),
	updatedAt: text("updatedAt").notNull(),
});

export const verification = sqliteTable("verification", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: text("expiresAt").notNull(),
	createdAt: text("createdAt"),
	updatedAt: text("updatedAt"),
});

// Better Auth rate limiting (rateLimit.storage: "database" in src/lib/auth.ts)

export const rateLimit = sqliteTable("rateLimit", {
	id: text("id").primaryKey(),
	key: text("key").notNull().unique(),
	count: integer("count").notNull(),
	lastRequest: integer("lastRequest").notNull(),
});

// App tables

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
