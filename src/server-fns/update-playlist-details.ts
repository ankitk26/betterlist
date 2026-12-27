import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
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
		const endpoint = `/playlists/${id}`;

		const { error } = await betterFetch(endpoint, {
			method: "PUT",
			baseURL: SPOTIFY_API_BASE_URL,
			headers: {
				Authorization: `Bearer ${spotify.token}`,
			},
			body: {
				name,
				description,
			},
		});

		if (error) {
			console.error(error);
			throw new Error("Something went wrong");
		}

		return { name, description };
	});
