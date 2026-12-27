import { Store } from "@tanstack/store";

export type SidebarLibrary = "artists" | "playlists" | "albums";

export type SidebarState = {
	library: SidebarLibrary;
};

const initialState: SidebarState = { library: "playlists" };

/** Framework-agnostic sidebar state. Read with `useSelector` (see `~/stores/react`). */
export const sidebarStore = new Store(initialState, ({ setState }) => ({
	setLibrary: (library: SidebarLibrary) => setState(() => ({ library })),
}));
