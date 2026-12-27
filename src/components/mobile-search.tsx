import {
	MagnifyingGlassIcon,
	XIcon,
	ArrowRightIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { searchItemsQuery } from "~/queries";
import { globalStore } from "~/stores/global-store";
import { useSelector } from "~/stores/react";
import CardGrid from "./card-grid";
import CardItem from "./card-item";
import TracksTable from "./tracks-table";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Skeleton } from "./ui/skeleton";

/**
 * Mobile-only search, Spotify-style: the overlay is the search screen —
 * submit renders the results inside it, and it stays open until a result
 * actually navigates. The desktop header keeps its inline input; below `md`
 * the header shows a search icon that opens this overlay. Page scroll is
 * locked by CSS while mounted (`html:has([data-mobile-layer])`).
 */
export default function MobileSearch() {
	const isOpen = useSelector(globalStore, (store) => store.searchOpen);
	const searchInput = useSelector(globalStore, (store) => store.searchInput);
	const [submittedQuery, setSubmittedQuery] = useState("");
	const pathname = useRouterState({ select: (s) => s.location.pathname });

	// A result tapped from the overlay navigates; close it once the new
	// route has committed, so the old screen never flashes underneath.
	useEffect(() => {
		globalStore.actions.setSearchOpen(false);
	}, [pathname]);

	const { data, isPending } = useQuery({
		...searchItemsQuery({ query: submittedQuery, type: "all" }),
		enabled: isOpen && submittedQuery.trim() !== "",
	});

	if (!isOpen) return null;

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		event.stopPropagation();
		if (searchInput.trim() === "") return;

		// Show the results inside the overlay; blur so the keyboard drops.
		setSubmittedQuery(searchInput);
		if (document.activeElement instanceof HTMLElement) {
			document.activeElement.blur();
		}
	};

	const hasQuery = submittedQuery.trim() !== "" && searchInput.trim() !== "";
	const hasResults =
		data &&
		(data.tracks.length > 0 ||
			data.artists.length > 0 ||
			data.albums.length > 0 ||
			data.playlists.filter((playlist) => playlist !== null).length > 0);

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

			<div className="flex flex-1 flex-col overflow-y-auto px-4 pb-4">
				<Link
					aria-disabled={searchInput.trim() === ""}
					className={
						"flex items-center justify-end gap-1 pt-2 pb-2 text-xs text-muted-foreground hover:text-foreground " +
						(searchInput.trim() === "" ? "pointer-events-none opacity-50" : "")
					}
					params={{ query: searchInput.trim() }}
					to="/search/$query"
				>
					Full search
					<ArrowRightIcon className="size-3" />
				</Link>

				{!hasQuery && (
					<div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
						<MagnifyingGlassIcon className="size-8 text-muted-foreground" />
						<p className="text-xs text-muted-foreground">
							Search artists, songs, albums and playlists
						</p>
					</div>
				)}

				{hasQuery && isPending && (
					<div className="space-y-2 pt-2">
						<Skeleton className="h-10 w-full" />
						<Skeleton className="h-10 w-full" />
						<Skeleton className="h-10 w-full" />
						<Skeleton className="h-10 w-full" />
					</div>
				)}

				{hasQuery && !isPending && !hasResults && (
					<p className="pt-6 text-center text-xs text-muted-foreground">
						No results for “{submittedQuery}”
					</p>
				)}

				{hasQuery && !isPending && hasResults && (
					<div className="space-y-6">
						{data.tracks.length > 0 && (
							<section>
								<h2 className="pb-2 text-sm font-medium">Songs</h2>
								<TracksTable
									canSelect={false}
									tracks={data.tracks}
									showCover
									showSubtitle
								/>
							</section>
						)}

						{data.artists.length > 0 && (
							<section>
								<h2 className="pb-2 text-sm font-medium">Artists</h2>
								<CardGrid
									mobileColumns={2}
									items={data.artists}
									getItemKey={(artist) => artist.id}
									renderItem={(artist) => (
										<CardItem
											item={{
												id: artist.id,
												image:
													artist.images && artist.images.length > 0
														? artist.images[0].url
														: "",
												title: artist.name,
												type: "artists",
											}}
										/>
									)}
								/>
							</section>
						)}

						{data.albums.length > 0 && (
							<section>
								<h2 className="pb-2 text-sm font-medium">Albums</h2>
								<CardGrid
									mobileColumns={2}
									items={data.albums}
									getItemKey={(album) => album.id}
									renderItem={(album) => (
										<CardItem
											item={{
												id: album.id,
												image:
													album.images && album.images.length > 0
														? album.images[0].url
														: "",
												title: album.name,
												subtitle: album.artists[0].name ?? "",
												type: "albums",
											}}
										/>
									)}
								/>
							</section>
						)}

						{data.playlists.filter((playlist) => playlist !== null).length >
							0 && (
							<section>
								<h2 className="pb-2 text-sm font-medium">Playlists</h2>
								<CardGrid
									mobileColumns={2}
									items={data.playlists.filter((playlist) => playlist !== null)}
									getItemKey={(playlist) => playlist.id}
									renderItem={(playlist) => (
										<CardItem
											item={{
												id: playlist.id,
												image: playlist.images?.[0]?.url ?? "",
												title: playlist.name,
												subtitle: playlist.description,
												type: "playlists",
											}}
										/>
									)}
								/>
							</section>
						)}
					</div>
				)}
			</div>
		</div>
	);
}
