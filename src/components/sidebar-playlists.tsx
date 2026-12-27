import { useSelector } from "~/stores/react";
import { sidebarStore } from "~/stores/sidebar-store";
import SidebarLikedSongs from "./sidebar-liked-songs";
import UserPlaylists from "./user-playlists";

export default function SidebarPlaylists() {
	const library = useSelector(sidebarStore, (store) => store.library);

	if (library !== "playlists") {
		return null;
	}

	return (
		<>
			<SidebarLikedSongs />
			<UserPlaylists />
		</>
	);
}
