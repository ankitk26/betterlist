import { z } from "zod";

/**
 * Spotify catalogue IDs (22-char base62, sometimes legacy shorter forms).
 * The character whitelist blocks path/query metacharacters (`/`, `?`, `&`,
 * `#`, `%`, `:`, `.`) so a caller-supplied ID can never redirect the
 * proxied Spotify API request to a different path or endpoint.
 */
export const spotifyIdSchema = z
	.string()
	.regex(/^[A-Za-z0-9_-]{1,64}$/, "Invalid Spotify ID");
