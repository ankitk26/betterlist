import { useQuery } from "@tanstack/react-query";
import { userAlbumsQuery, userArtistsQuery } from "~/queries";
import { useSelector } from "~/stores/react";
import { sidebarStore } from "~/stores/sidebar-store";
import SidebarLibraryItem from "./sidebar-library-item";
import SidebarSkeleton from "./sidebar-skeleton";

type Props = {
	type: "albums" | "artists";
};

export default function SidebarLibraryList({ type }: Props) {
	const library = useSelector(sidebarStore, (store) => store.library);

	const { data: albums, isPending: isAlbumsPending } = useQuery({
		...userAlbumsQuery,
		enabled: library === "albums",
	});
	const { data: artists, isPending: isArtistsPending } = useQuery({
		...userArtistsQuery,
		enabled: library === "artists",
	});

	if (library !== type) {
		return null;
	}

	const isPending = type === "albums" ? isAlbumsPending : isArtistsPending;

	if (isPending) {
		return <SidebarSkeleton />;
	}

	if (type === "albums") {
		return albums?.map((album) => (
			<SidebarLibraryItem
				id={album.album.id}
				image={album.album.images[0].url}
				key={`album_${album.album.id}`}
				subtitle={
					album.album.artists.length > 0 ? album.album.artists[0].name : ""
				}
				title={album.album.name}
			/>
		));
	}

	return artists?.map((artist) => (
		<SidebarLibraryItem
			id={artist.id}
			image={artist.images[0].url}
			key={`sidebar_artist_${artist.id}`}
			title={artist.name}
		/>
	));
}
