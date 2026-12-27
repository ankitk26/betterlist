import { createServerFn } from "@tanstack/react-start";
import { spotifyIdSchema } from "~/lib/spotify-id";
import { spotifyGetOr } from "~/lib/spotify.server";
import type { Album } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const getAlbumById = createServerFn({ method: "GET" })
	.validator(spotifyIdSchema)
	.handler(async ({ data: albumId }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		return spotifyGetOr<Album | null>(
			spotify.token,
			`/albums/${albumId}`,
			null,
		);
	});
