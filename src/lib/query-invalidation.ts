import type { QueryClient } from "@tanstack/react-query";
import {
	likedSongsCountKeys,
	likedSongsInfiniteQuery,
	playlistKeys,
	userPlaylistsKeys,
} from "~/queries";

/**
 * Invalidates one playlist's detail and tracks (prefix match covers
 * `["playlist", id, "tracks"]` too) plus the playlists library list.
 */
export function invalidatePlaylistData(
	queryClient: QueryClient,
	playlistId?: string,
) {
	if (playlistId) {
		void queryClient.invalidateQueries({
			queryKey: playlistKeys.parts(playlistId),
		});
	}
	void queryClient.invalidateQueries({
		queryKey: userPlaylistsKeys.all,
	});
}

/** Invalidates the liked songs list and its sidebar count. */
export function invalidateLikedSongs(queryClient: QueryClient) {
	void queryClient.invalidateQueries({
		queryKey: likedSongsCountKeys.all,
	});
	void queryClient.invalidateQueries({
		queryKey: likedSongsInfiniteQuery.queryKey,
	});
}
