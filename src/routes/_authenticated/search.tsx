import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import CardGrid from "~/components/card-grid";
import CardItem from "~/components/card-item";
import SearchFilters from "~/components/search-filters";
import TracksTable from "~/components/tracks-table";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import { searchItemsQuery } from "~/queries";

const searchFilterTags = [
	{ label: "All", type: "all" },
	{ label: "Songs", type: "tracks" },
	{ label: "Albums", type: "albums" },
	{ label: "Artists", type: "artists" },
	{ label: "Playlists", type: "playlists" },
] as const;

type SearchType = (typeof searchFilterTags)[number]["type"];

type SearchSearch = {
	q?: string;
	type?: SearchType;
};

const searchTypeStrings = new Set<string>(
	searchFilterTags.map((tag) => tag.type),
);
const isSearchType = (value: unknown): value is SearchType =>
	typeof value === "string" && searchTypeStrings.has(value);

export const Route = createFileRoute("/_authenticated/search")({
	validateSearch: (search): SearchSearch => {
		return {
			q: typeof search.q === "string" ? search.q : undefined,
			type: isSearchType(search.type) ? search.type : undefined,
		};
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { q: queryParam, type: typeParam } = Route.useSearch();
	const navigate = useNavigate();
	const [input, setInput] = useState(queryParam ?? "");

	const q = queryParam ?? "";
	const activeType = typeParam ?? "all";

	// Keep the field in sync when q changes from the outside (back/forward).
	const [prevQ, setPrevQ] = useState(q);
	if (prevQ !== q) {
		setPrevQ(q);
		setInput(q);
	}
	// The API wants the singular form: tracks -> track, albums -> album, ...
	const singularApiTypes = {
		tracks: "track",
		albums: "album",
		artists: "artist",
		playlists: "playlist",
	} as const;
	const apiType = activeType === "all" ? "all" : singularApiTypes[activeType];

	const { data, isPending } = useQuery({
		...searchItemsQuery({
			query: q,
			type: apiType,
			...(activeType !== "all" ? { limit: 50 } : null),
		}),
		enabled: q.trim() !== "",
	});

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault();
		const trimmed = input.trim();
		if (trimmed === "") {
			return;
		}
		void navigate({ to: "/search", search: { q: trimmed, type: activeType } });
	};

	const changeType = (next: SearchType) => {
		void navigate({ to: "/search", search: { q, type: next } });
	};

	const hasQuery = q.trim() !== "";
	const hasResults =
		data &&
		(data.tracks.length > 0 ||
			data.artists.length > 0 ||
			data.albums.length > 0 ||
			data.playlists.some((playlist) => playlist !== null));

	return (
		<section className="flex flex-col items-stretch gap-6">
			<form className="flex items-center gap-2" onSubmit={handleSubmit}>
				<Input
					autoFocus
					enterKeyHint="search"
					onChange={(e) => setInput(e.target.value)}
					placeholder="Artists, Songs, Playlists"
					spellCheck={false}
					className="h-10 text-sm"
					value={input}
				/>
				<Button
					className="h-10! px-4"
					disabled={input.trim() === ""}
					size="sm"
					type="submit"
				>
					Search
				</Button>
			</form>

			<SearchFilters
				activeType={activeType}
				disabled={!hasQuery}
				onTypeChange={changeType}
			/>

			{!hasQuery && (
				<div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
					<MagnifyingGlassIcon className="size-8 text-muted-foreground" />
					<p className="text-xs text-muted-foreground">
						Search artists, songs, albums and playlists
					</p>
				</div>
			)}

			{hasQuery && isPending && (
				<div className="space-y-2">
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
					<Skeleton className="h-10 w-full" />
				</div>
			)}

			{hasQuery && !isPending && !hasResults && (
				<p className="text-center text-xs text-muted-foreground">
					No results for “{q}”
				</p>
			)}

			{hasQuery && !isPending && hasResults && (
				<>
					{activeType === "all" || activeType === "tracks" ? (
						<section>
							{activeType === "tracks" && (
								<h2 className="pb-2 text-sm font-medium">Songs</h2>
							)}
							{data.tracks.length > 0 ? (
								<TracksTable
									canSelect={false}
									tracks={data.tracks}
									showCover
									showSubtitle
								/>
							) : (
								<p className="text-xs text-muted-foreground">No songs found</p>
							)}
						</section>
					) : null}

					{activeType === "all" || activeType === "artists" ? (
						<section>
							{activeType === "artists" && (
								<h2 className="pb-2 text-sm font-medium">Artists</h2>
							)}
							{data.artists.length > 0 ? (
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
							) : (
								<p className="text-xs text-muted-foreground">
									No artists found
								</p>
							)}
						</section>
					) : null}

					{activeType === "all" || activeType === "albums" ? (
						<section>
							{activeType === "albums" && (
								<h2 className="pb-2 text-sm font-medium">Albums</h2>
							)}
							{data.albums.length > 0 ? (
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
							) : (
								<p className="text-xs text-muted-foreground">No albums found</p>
							)}
						</section>
					) : null}

					{activeType === "all" || activeType === "playlists" ? (
						<section>
							{activeType === "playlists" && (
								<h2 className="pb-2 text-sm font-medium">Playlists</h2>
							)}
							{data.playlists.some((playlist) => playlist !== null) ? (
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
							) : (
								<p className="text-xs text-muted-foreground">
									No playlists found
								</p>
							)}
						</section>
					) : null}
				</>
			)}
		</section>
	);
}
