import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { spotifyRequestOr } from "~/lib/spotify.server";
import type { Playlist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const createPlaylist = createServerFn({ method: "POST" })
	.validator(z.string())
	.handler(async ({ data: playlistName }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const newPlaylist = await spotifyRequestOr<Playlist | null>(
			spotify.token,
			`/users/${spotify.accountId}/playlists`,
			{ method: "POST", body: { name: playlistName } },
			null,
		);

		if (!newPlaylist) {
			throw new Error("Something went wrong");
		}

		const formattedPlaylist: Playlist = {
			id: newPlaylist.id,
			images: newPlaylist.images,
			name: newPlaylist.name,
			owner: newPlaylist.owner,
			tracks: newPlaylist.tracks,
			type: newPlaylist.type,
			description: newPlaylist.description,
			items: newPlaylist.items,
			total: newPlaylist.total,
		};

		return formattedPlaylist;
	});
