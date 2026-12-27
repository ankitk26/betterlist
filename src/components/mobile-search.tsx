import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react/dist/ssr";
import { useNavigate } from "@tanstack/react-router";
import { globalStore } from "~/stores/global-store";
import { useSelector } from "~/stores/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

/**
 * Mobile-only full-screen search, Spotify-style: search is a destination,
 * not a strip squeezed into the header. The desktop header keeps its inline
 * input; below `md` the header shows a search icon that opens this overlay.
 * Page scroll is locked by CSS while mounted (`html:has([data-mobile-layer])`).
 */
export default function MobileSearch() {
	const navigate = useNavigate();
	const isOpen = useSelector(globalStore, (store) => store.searchOpen);
	const searchInput = useSelector(globalStore, (store) => store.searchInput);

	if (!isOpen) return null;

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		event.stopPropagation();
		if (searchInput.trim() === "") return;

		globalStore.actions.setSearchOpen(false);
		void navigate({
			to: "/search/$query",
			params: { query: searchInput },
		});
	};

	return (
		<div
			className="fixed inset-0 z-[60] flex animate-in flex-col bg-background duration-200 fade-in-0 slide-in-from-top-2 md:hidden"
			data-mobile-layer=""
			role="dialog"
			aria-label="Search"
		>
			<form
				className="flex items-center gap-2 border-b border-border p-2"
				onSubmit={handleSubmit}
			>
				<Button
					aria-label="Close search"
					className="size-10!"
					onClick={() => globalStore.actions.setSearchOpen(false)}
					size="icon"
					variant="ghost"
					type="button"
				>
					<XIcon />
				</Button>
				<Input
					autoFocus
					enterKeyHint="search"
					onChange={(e) => globalStore.actions.setSearchInput(e.target.value)}
					placeholder="Artists, Songs, Playlists"
					spellCheck={false}
					className="h-10! flex-1 text-sm!"
					value={searchInput}
				/>
				<Button
					className="h-10! px-4"
					disabled={searchInput.trim() === ""}
					size="sm"
					type="submit"
				>
					Search
				</Button>
			</form>

			<div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
				<MagnifyingGlassIcon className="size-8 text-muted-foreground" />
				<p className="text-xs text-muted-foreground">
					Search artists, songs, albums and playlists
				</p>
			</div>
		</div>
	);
}
