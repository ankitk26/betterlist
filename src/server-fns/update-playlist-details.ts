import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifySend } from "~/lib/spotify.server";
import { getSpotifyContext } from "./get-spotify-context.server";

export const updatePlaylistDetails = createServerFn({ method: "POST" })
	.validator(
		z.object({
			id: spotifyIdSchema,
			name: z.string(),
			description: z.string(),
		}),
	)
	.handler(async ({ data: { id, name, description } }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		await spotifySend(spotify.token, `/playlists/${id}`, {
			method: "PUT",
			body: { name, description },
		});

		return { name, description };
	});
