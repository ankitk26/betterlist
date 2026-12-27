import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { getAlbumById } from "~/server-fns/get-album-by-id";
import { getArtistAlbumGroup } from "~/server-fns/get-artist-album-group";
import type { ArtistAlbumGroupParams } from "~/server-fns/get-artist-album-group";
import { getArtistById } from "~/server-fns/get-artist-by-id";
import { getArtistDiscography } from "~/server-fns/get-artist-discography";
import { getArtistTopTracks } from "~/server-fns/get-artist-top-tracks";
import { getAuthSession } from "~/server-fns/get-auth-session";
import { getLikedSongs } from "~/server-fns/get-liked-songs";
import { getLikedSongsCount } from "~/server-fns/get-liked-songs-count";
import { getPlaylistById } from "~/server-fns/get-playlist-by-id";
import { getPlaylistTracks } from "~/server-fns/get-playlist-tracks";
import { getSearchItems } from "~/server-fns/get-search-items";
import type { SearchItemsParams } from "~/server-fns/get-search-items";
import { getUserAlbums } from "~/server-fns/get-user-albums";
import { getUserArtists } from "~/server-fns/get-user-artists";
import { getUserPlaylists } from "~/server-fns/get-user-playlists";
import { getUserTopArtists } from "~/server-fns/get-user-top-artists";
import type { UserTopArtistsParams } from "~/server-fns/get-user-top-artists";
import { getUserTopTracks } from "~/server-fns/get-user-top-tracks";
import type { UserTopTracksParams } from "~/server-fns/get-user-top-tracks";

/**
 * Builds a key factory for one cache entity. `all` is the entity's root key
 * (for prefix invalidation); `parts` derives child keys. Each root literal
 * below is the only place that string appears.
 */
function makeKeys<Root extends string>(root: Root) {
	return {
		all: [root] as const,
		parts: (...parts: unknown[]) => [root, ...parts] as const,
	};
}

export const authKeys = makeKeys("auth");
export const albumKeys = makeKeys("album");
export const artistKeys = makeKeys("artist");
export const likedSongsCountKeys = makeKeys("liked_songs_count");
export const likedSongsKeys = makeKeys("liked_songs");
export const playlistKeys = makeKeys("playlist");
export const searchKeys = makeKeys("search");
export const userAlbumsKeys = makeKeys("user_albums");
export const userArtistsKeys = makeKeys("user_artists");
export const userPlaylistsKeys = makeKeys("user_playlists");
export const userTopArtistsKeys = makeKeys("user_top_artists");
export const userTopTracksKeys = makeKeys("user_top_tracks");

export const authSessionQuery = queryOptions({
	queryKey: authKeys.parts("session"),
	queryFn: ({ signal }) => getAuthSession({ signal }),
	staleTime: 1000 * 60 * 15, // 15 minutes
});

export const likedSongsCountQuery = queryOptions({
	queryKey: likedSongsCountKeys.all,
	queryFn: () => getLikedSongsCount(),
});

export const userPlaylistsQuery = queryOptions({
	queryKey: userPlaylistsKeys.all,
	queryFn: () => getUserPlaylists(),
});

export const userAlbumsQuery = queryOptions({
	queryKey: userAlbumsKeys.all,
	queryFn: () => getUserAlbums(),
});

export const userArtistsQuery = queryOptions({
	queryKey: userArtistsKeys.all,
	queryFn: () => getUserArtists(),
});

export const userTopTracksQuery = (params: UserTopTracksParams) =>
	queryOptions({
		queryKey: userTopTracksKeys.parts({ ...params }),
		queryFn: () => getUserTopTracks({ data: { ...params } }),
	});

export const userTopArtistsQuery = (params: UserTopArtistsParams) =>
	queryOptions({
		queryKey: userTopArtistsKeys.parts({ ...params }),
		queryFn: () => getUserTopArtists({ data: { ...params } }),
	});

export const albumByIdQuery = (albumId: string) =>
	queryOptions({
		queryKey: albumKeys.parts(albumId),
		queryFn: () => getAlbumById({ data: albumId }),
	});

export const artistByIdQuery = (artistId: string) =>
	queryOptions({
		queryKey: artistKeys.parts(artistId),
		queryFn: () => getArtistById({ data: artistId }),
	});

export const artistTopTracksQuery = (artistId: string) =>
	queryOptions({
		queryKey: artistKeys.parts("top_tracks", artistId),
		queryFn: () => getArtistTopTracks({ data: artistId }),
	});

export const artistDiscographyQuery = (artistId: string) =>
	queryOptions({
		queryKey: artistKeys.parts("discography", artistId),
		queryFn: () => getArtistDiscography({ data: artistId }),
	});

export const artistAlbumGroupQuery = (params: ArtistAlbumGroupParams) =>
	queryOptions({
		queryKey: artistKeys.parts("album_group", params.group, params.artistId),
		queryFn: () => getArtistAlbumGroup({ data: params }),
	});

export const playlistByIdQuery = (playlistId: string) =>
	queryOptions({
		queryKey: playlistKeys.parts(playlistId),
		queryFn: () => getPlaylistById({ data: playlistId }),
	});

export const playlistTracksInfiniteQuery = (playlistId: string) =>
	infiniteQueryOptions({
		queryKey: playlistKeys.parts(playlistId, "tracks"),
		queryFn: ({ pageParam }) =>
			getPlaylistTracks({ data: { playlistId, offset: pageParam } }),
		initialPageParam: 0,
		getNextPageParam: (lastPage) => lastPage.nextOffset,
	});

export const likedSongsInfiniteQuery = infiniteQueryOptions({
	queryKey: likedSongsKeys.parts("tracks"),
	queryFn: ({ pageParam }) => getLikedSongs({ data: { offset: pageParam } }),
	initialPageParam: 0,
	getNextPageParam: (lastPage) => lastPage.nextOffset,
});

export const searchItemsQuery = (params: SearchItemsParams) =>
	queryOptions({
		queryKey: searchKeys.parts({ ...params }),
		queryFn: () => getSearchItems({ data: { ...params } }),
	});
