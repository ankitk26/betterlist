import { Store } from "@tanstack/store";

export type SidebarLibrary = "artists" | "playlists" | "albums";

export type SidebarState = {
	library: SidebarLibrary;
	/** Whether the mobile slide-in drawer is open. Ignored on desktop. */
	mobileOpen: boolean;
};

const initialState: SidebarState = { library: "playlists", mobileOpen: false };

/** Framework-agnostic sidebar state. Read with `useSelector` (see `~/stores/react`). */
export const sidebarStore = new Store(initialState, ({ setState }) => ({
	setLibrary: (library: SidebarLibrary) =>
		setState((state) => ({ ...state, library })),
	setMobileOpen: (mobileOpen: boolean) =>
		setState((state) =>
			state.mobileOpen === mobileOpen ? state : { ...state, mobileOpen },
		),
}));
