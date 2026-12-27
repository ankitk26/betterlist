import { betterFetch } from "@better-fetch/fetch";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";
import type { Playlist } from "~/types";
import { getSpotifyContext } from "./get-spotify-context.server";

export const createPlaylist = createServerFn({ method: "POST" })
	.validator(z.string())
	.handler(async ({ data: playlistName }) => {
		const spotify = await getSpotifyContext();
		if (!spotify) {
			throw new Error("Invalid request");
		}

		const endpoint = `/users/${spotify.accountId}/playlists`;

		const { data: newPlaylist, error } = await betterFetch<Playlist>(endpoint, {
			method: "POST",
			baseURL: SPOTIFY_API_BASE_URL,
			headers: {
				Authorization: `Bearer ${spotify.token}`,
			},
			body: {
				name: playlistName,
			},
		});

		if (error) {
			console.error(error);
			throw new Error("Something went wrong");
		}

		if (!newPlaylist) {
			return null;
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
