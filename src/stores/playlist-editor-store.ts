import { batch, createAtom, Store } from "@tanstack/store";

export type PlaylistEditorState = {
	selectedTrackIds: Set<string>;
};

const initialState: PlaylistEditorState = {
	selectedTrackIds: new Set<string>(),
};

/**
 * Framework-agnostic playlist selection store.
 *
 * Read from React with `useSelector` (see `~/stores/react`); write through
 * `playlistEditorStore.actions`. Every update returns a new state object and
 * a new `Set` — the previous selection is never mutated. No-op updates return
 * the previous state, so subscribers are not notified.
 */
export const playlistEditorStore = new Store(initialState, ({ setState }) => ({
	/** Select one track. */
	add: (trackId: string) =>
		setState((prev) => {
			if (prev.selectedTrackIds.has(trackId)) {
				return prev;
			}
			return {
				selectedTrackIds: new Set(prev.selectedTrackIds).add(trackId),
			};
		}),

	/** Select exactly the given tracks, replacing the current selection. */
	addAll: (trackIds: readonly string[]) =>
		// Related bulk write: batch coalesces notifications so subscribers
		// render once, even if more editor state is written alongside.
		batch(() => setState(() => ({ selectedTrackIds: new Set(trackIds) }))),

	/** Deselect one track. */
	remove: (trackId: string) =>
		setState((prev) => {
			if (!prev.selectedTrackIds.has(trackId)) {
				return prev;
			}
			const next = new Set(prev.selectedTrackIds);
			next.delete(trackId);
			return { selectedTrackIds: next };
		}),

	/** Flip one track in or out of the selection. */
	toggle: (trackId: string) =>
		setState((prev) => {
			const next = new Set(prev.selectedTrackIds);
			if (next.has(trackId)) {
				next.delete(trackId);
			} else {
				next.add(trackId);
			}
			return { selectedTrackIds: next };
		}),

	/** Deselect everything. */
	clearAll: () =>
		batch(() => setState(() => ({ selectedTrackIds: new Set() }))),
}));

/**
 * Derived stores (computed atoms). They recompute lazily, track their
 * dependencies automatically, and only notify subscribers when the derived
 * value actually changes.
 */
export const selectedTrackCount = createAtom(
	() => playlistEditorStore.state.selectedTrackIds.size,
);

export const hasSelectedTracks = createAtom(
	() => playlistEditorStore.state.selectedTrackIds.size > 0,
);
