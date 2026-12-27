import { createServerFn } from "@tanstack/react-start";
import { spotifyGetOr } from "~/lib/spotify.server";
import { getSpotifyContext } from "./get-spotify-context.server";

type LikedSongsPage = {
	total: number;
};

export const getLikedSongsCount = createServerFn({ method: "GET" }).handler(
	async () => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const response = await spotifyGetOr<LikedSongsPage | null>(
			spotify.token,
			"/me/tracks?limit=50",
			null,
		);

		return {
			count: response?.total ?? 0,
		};
	},
);
