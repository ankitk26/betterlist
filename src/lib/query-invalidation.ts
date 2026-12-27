import type { QueryClient } from "@tanstack/react-query";
import {
	likedSongsCountQuery,
	likedSongsInfiniteQuery,
	userPlaylistsQuery,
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
			queryKey: ["playlist", playlistId],
		});
	}
	void queryClient.invalidateQueries({
		queryKey: userPlaylistsQuery.queryKey,
	});
}

/** Invalidates the liked songs list and its sidebar count. */
export function invalidateLikedSongs(queryClient: QueryClient) {
	void queryClient.invalidateQueries({
		queryKey: likedSongsCountQuery.queryKey,
	});
	void queryClient.invalidateQueries({
		queryKey: likedSongsInfiniteQuery.queryKey,
	});
}
