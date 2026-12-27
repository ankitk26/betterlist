import { useQuery } from "@tanstack/react-query";
import {
	userAlbumsQuery,
	userArtistsQuery,
	userPlaylistsQuery,
} from "~/queries";
import { useSelector } from "~/stores/react";
import { sidebarStore } from "~/stores/sidebar-store";
import SidebarLibraryItem from "./sidebar-library-item";
import SidebarLikedSongs from "./sidebar-liked-songs";
import SidebarSkeleton from "./sidebar-skeleton";

/**
 * Renders the active sidebar library tab (playlists, albums or artists).
 * Only the query of the tab that is showing is enabled, so switching tabs
 * fetches exactly one library.
 */
export default function SidebarLibrary() {
	const library = useSelector(sidebarStore, (store) => store.library);

	const { data: playlists, isPending: isPlaylistsPending } = useQuery({
		...userPlaylistsQuery,
		enabled: library === "playlists",
	});
	const { data: albums, isPending: isAlbumsPending } = useQuery({
		...userAlbumsQuery,
		enabled: library === "albums",
	});
	const { data: artists, isPending: isArtistsPending } = useQuery({
		...userArtistsQuery,
		enabled: library === "artists",
	});

	if (library === "playlists") {
		return (
			<>
				<SidebarLikedSongs />
				{isPlaylistsPending ? (
					<SidebarSkeleton />
				) : (
					playlists?.map((playlist) => (
						<SidebarLibraryItem
							id={playlist.id}
							image={playlist.images?.[0]?.url ?? ""}
							key={`playlist__${playlist.id}`}
							title={playlist.name ?? ""}
						/>
					))
				)}
			</>
		);
	}

	if (library === "albums") {
		return isAlbumsPending ? (
			<SidebarSkeleton />
		) : (
			albums?.map((album) => (
				<SidebarLibraryItem
					id={album.album.id}
					image={album.album.images[0].url}
					key={`album_${album.album.id}`}
					subtitle={
						album.album.artists.length > 0 ? album.album.artists[0].name : ""
					}
					title={album.album.name}
				/>
			))
		);
	}

	return isArtistsPending ? (
		<SidebarSkeleton />
	) : (
		artists?.map((artist) => (
			<SidebarLibraryItem
				id={artist.id}
				image={artist.images[0].url}
				key={`sidebar_artist_${artist.id}`}
				title={artist.name}
			/>
		))
	);
}
