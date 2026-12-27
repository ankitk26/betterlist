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

export const authSessionQuery = queryOptions({
	queryKey: ["auth", "session"],
	queryFn: ({ signal }) => getAuthSession({ signal }),
	staleTime: 1000 * 60 * 15, // 15 minutes
});

export const likedSongsCountQuery = queryOptions({
	queryKey: ["liked_songs_count"],
	queryFn: () => getLikedSongsCount(),
});

export const userPlaylistsQuery = queryOptions({
	queryKey: ["user_playlists"],
	queryFn: () => getUserPlaylists(),
});

export const userAlbumsQuery = queryOptions({
	queryKey: ["user_albums"],
	queryFn: () => getUserAlbums(),
});

export const userArtistsQuery = queryOptions({
	queryKey: ["user_artists"],
	queryFn: () => getUserArtists(),
});

export const userTopTracksQuery = (params: UserTopTracksParams) =>
	queryOptions({
		queryKey: ["user_top_tracks", { ...params }],
		queryFn: () => getUserTopTracks({ data: { ...params } }),
	});

export const userTopArtistsQuery = (params: UserTopArtistsParams) =>
	queryOptions({
		queryKey: ["user_top_artists", { ...params }],
		queryFn: () => getUserTopArtists({ data: { ...params } }),
	});

export const albumByIdQuery = (albumId: string) =>
	queryOptions({
		queryKey: ["album", albumId],
		queryFn: () => getAlbumById({ data: albumId }),
	});

export const artistByIdQuery = (artistId: string) =>
	queryOptions({
		queryKey: ["artist", artistId],
		queryFn: () => getArtistById({ data: artistId }),
	});

export const artistTopTracksQuery = (artistId: string) =>
	queryOptions({
		queryKey: ["artist", "top_tracks", artistId],
		queryFn: () => getArtistTopTracks({ data: artistId }),
	});

export const artistDiscographyQuery = (artistId: string) =>
	queryOptions({
		queryKey: ["artist", "discography", artistId],
		queryFn: () => getArtistDiscography({ data: artistId }),
	});

export const artistAlbumGroupQuery = (params: ArtistAlbumGroupParams) =>
	queryOptions({
		queryKey: ["artist", "album_group", params.group, params.artistId],
		queryFn: () => getArtistAlbumGroup({ data: params }),
	});

export const playlistByIdQuery = (playlistId: string) =>
	queryOptions({
		queryKey: ["playlist", playlistId],
		queryFn: () => getPlaylistById({ data: playlistId }),
	});

export const playlistTracksInfiniteQuery = (playlistId: string) =>
	infiniteQueryOptions({
		queryKey: ["playlist", playlistId, "tracks"],
		queryFn: ({ pageParam }) =>
			getPlaylistTracks({ data: { playlistId, offset: pageParam } }),
		initialPageParam: 0,
		getNextPageParam: (lastPage) => lastPage.nextOffset,
	});

export const likedSongsInfiniteQuery = infiniteQueryOptions({
	queryKey: ["liked_songs", "tracks"],
	queryFn: ({ pageParam }) => getLikedSongs({ data: { offset: pageParam } }),
	initialPageParam: 0,
	getNextPageParam: (lastPage) => lastPage.nextOffset,
});

export const searchItemsQuery = (params: SearchItemsParams) =>
	queryOptions({
		queryKey: ["search", { ...params }],
		queryFn: () => getSearchItems({ data: { ...params } }),
	});
