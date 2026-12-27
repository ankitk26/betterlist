import { Store } from "@tanstack/store";

export type GlobalState = {
	searchInput: string;
};

const initialState: GlobalState = { searchInput: "" };

/** Framework-agnostic global app state. Read with `useSelector` (see `~/stores/react`). */
export const globalStore = new Store(initialState, ({ setState }) => ({
	setSearchInput: (searchInput: string) =>
		setState((state) =>
			state.searchInput === searchInput ? state : { ...state, searchInput },
		),
}));
