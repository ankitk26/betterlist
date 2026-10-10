import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { createServerFn } from "@tanstack/react-start";
import { generateObject } from "ai";
import { env } from "cloudflare:workers";
import { z } from "zod";

const routeTracksSchema = z.object({
	tracks: z.array(
		z.object({
			id: z.string(),
			name: z.string(),
			artist: z.string(),
		}),
	),
	playlists: z.array(
		z.object({
			id: z.string(),
			name: z.string(),
			// Optional user-written intent ("sad late-night bedroom pop", etc).
			// Empty when the playlist has no description on Spotify.
			description: z.string(),
			// User-assigned app tags ("late-night", "tamil", etc).
			tags: z.array(z.string()),
		}),
	),
});

// Batches stay small so a single malformed response can't tank the whole
// run, and so progress updates stay frequent.
export const ROUTE_BATCH_SIZE = 20;

// Spotify descriptions are free text; collapse newlines so each playlist
// stays on one line in the prompt.
function normalizeDescription(description?: string): string {
	return (description ?? "").replace(/\s+/g, " ").trim();
}

export const routeTracksToPlaylists = createServerFn({ method: "POST" })
	.validator(routeTracksSchema)
	.handler(async ({ data }) => {
		if (data.tracks.length === 0) {
			return { assignments: {} as Record<string, string | null> };
		}

		const apiKey = env.OPENROUTER_API_KEY;

		if (!apiKey) {
			throw new Error(
				"OpenRouter API key is not configured (set OPENROUTER_API_KEY)",
			);
		}

		const openrouter = createOpenRouter({ apiKey });

		// Descriptions carry the user's intent for a playlist; fall back to a
		// placeholder so the model knows the playlist is loosely defined.
		const playlistLines = data.playlists
			.map((playlist, index) => {
				// Tags are the user's own labels, so they take priority over the
				// Spotify description when the playlist has any.
				const details =
					playlist.tags.length > 0
						? `tags: ${playlist.tags.join(", ")}`
						: normalizeDescription(playlist.description) ||
							"No description provided — infer the playlist's purpose from its name";
				return `${index}: "${playlist.name}" — ${details}`;
			})
			.join("\n");

		const trackLines = data.tracks
			.map((track, index) => `${index}: "${track.name}" by ${track.artist}`)
			.join("\n");

		const { object } = await generateObject({
			model: openrouter("typesafe/jev-router"),
			temperature: 0,
			schema: z.object({
				assignments: z
					.array(z.union([z.number().int(), z.null()]))
					.length(data.tracks.length)
					.describe(
						"For each track index, the index of the best-fitting playlist, or null if no playlist fits at all",
					),
			}),
			system:
				"You are a music playlist curator. You categorize tracks into a user's playlists. Respond ONLY with the requested JSON object.",
			prompt: `Assign each track (by track index) to the single playlist (by playlist index) whose description best matches it, or null if none of the playlists fit the track at all.

The playlists are user-curated, mutually exclusive categories: a playlist may be dedicated to an artist, a language, a region, a genre or a vibe. The description is the intent — trust it over the playlist's name, and never place a track into a playlist whose description it contradicts. Some playlists are described by user-attached tags (after "tags:") instead of a description. Tags are short labels the user chose to mark what the playlist is for; treat them as strong hints. When in doubt, use null instead of guessing. Judge by genre, language, mood, energy and style; do not force a track into a playlist.

Playlists (the values you may use are playlist indices):
${playlistLines}

Tracks:
${trackLines}

Respond with JSON of the form: {"assignments": [<playlist index or null>, ...]} with exactly ${data.tracks.length} items, where item index is the routing for the track with that index.`,
		});

		const assignments: Record<string, string | null> = {};

		for (const [index, track] of data.tracks.entries()) {
			const playlistIndex = object.assignments[index] ?? null;

			const playlist =
				playlistIndex !== null &&
				playlistIndex >= 0 &&
				playlistIndex < data.playlists.length
					? data.playlists[playlistIndex]
					: null;

			assignments[track.id] = playlist?.id ?? null;
		}

		return { assignments };
	});
