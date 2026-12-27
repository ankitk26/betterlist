import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Artist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getArtistById = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: artistId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		return spotifyGetOr<Artist | null>(
			spotify.token,
			`/artists/${artistId}`,
			null,
		);
	});
