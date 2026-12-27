import { Store } from "@tanstack/store";

export type GlobalState = {
	searchInput: string;
	/** Whether the mobile full-screen search overlay is open. */
	searchOpen: boolean;
};

const initialState: GlobalState = { searchInput: "", searchOpen: false };

/** Framework-agnostic global app state. Read with `useSelector` (see `~/stores/react`). */
export const globalStore = new Store(initialState, ({ setState }) => ({
	setSearchInput: (searchInput: string) =>
		setState((state) =>
			state.searchInput === searchInput ? state : { ...state, searchInput },
		),
	setSearchOpen: (searchOpen: boolean) =>
		setState((state) =>
			state.searchOpen === searchOpen ? state : { ...state, searchOpen },
		),
}));
