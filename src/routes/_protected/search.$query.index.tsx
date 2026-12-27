import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import CardGrid from "~/components/card-grid";
import CardItem from "~/components/card-item";
import TracksTable from "~/components/tracks-table";
import TracksTableSkeleton from "~/components/tracks-table-skeleton";
import { searchItemsQuery } from "~/queries";

export const Route = createFileRoute("/_protected/search/$query/")({
	loader: ({ context, params }) =>
		context.queryClient
			.ensureQueryData(searchItemsQuery({ query: params.query, type: "all" }))
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { query } = Route.useParams();
	const { data, isPending } = useQuery(
		searchItemsQuery({ query, type: "all" }),
	);

	if (isPending) {
		return (
			<div className="space-y-10">
				<TracksTableSkeleton />
				<CardGrid isPending items={[]} />
				<CardGrid isPending items={[]} />
			</div>
		);
	}

	if (!data) {
		return <div className="flex flex-col items-stretch gap-8">No results</div>;
	}

	return (
		<>
			{data.tracks.length > 0 && (
				<div className="flex flex-col items-stretch">
					<h1>Tracks</h1>
					<TracksTable
						tracks={data.tracks}
						showAlbum
						showCover
						showSubtitle
						canSelect={false}
					/>
				</div>
			)}

			{data.artists.length > 0 && (
				<div>
					<h1>Artists</h1>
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
				</div>
			)}

			{data.albums.length > 0 && (
				<div>
					<h1>Albums</h1>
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
				</div>
			)}

			{data.playlists.filter((playlist) => playlist !== null).length > 0 && (
				<div>
					<h1>Playlists</h1>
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
				</div>
			)}
		</>
	);
}
