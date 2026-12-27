import { useInfiniteQuery } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import PlaylistHeader from "~/components/playlist-header";
import SquareCoverPageSkeleton from "~/components/square-cover-page-skeleton";
import TracksTable from "~/components/tracks-table";
import TracksTableActions from "~/components/tracks-table-actions";
import { Button } from "~/components/ui/button";
import { playlistByIdQuery, playlistTracksInfiniteQuery } from "~/queries";

export const Route = createFileRoute("/_authenticated/playlists/$playlistId")({
	loader: ({ context, params }) =>
		Promise.all([
			context.queryClient.ensureQueryData(playlistByIdQuery(params.playlistId)),
			context.queryClient.fetchInfiniteQuery({
				...playlistTracksInfiniteQuery(params.playlistId),
				pages: 1,
			}),
		]).catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { playlistId } = Route.useParams();
	const { data: playlist, isPending: isPlaylistPending } = useQuery(
		playlistByIdQuery(playlistId),
	);

	const {
		data: tracksData,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isPending: isTracksPending,
	} = useInfiniteQuery(playlistTracksInfiniteQuery(playlistId));

	const tracks = useMemo(() => {
		if (!tracksData) return [];
		return tracksData.pages.flatMap((page) => page.tracks);
	}, [tracksData]);

	const totalTracks = tracksData?.pages[0]?.total ?? 0;

	if (isPlaylistPending || isTracksPending) {
		return <SquareCoverPageSkeleton />;
	}

	return (
		<div className="space-y-8">
			{playlist && (
				<PlaylistHeader playlist={playlist} trackCount={totalTracks} />
			)}

			{tracks.length === 0 && (
				<div className="mt-12 border border-dashed border-border p-12">
					<div className="flex flex-col items-center space-y-2 text-center">
						<p className="text-lg font-medium text-foreground">No tracks yet</p>
						<p className="text-sm text-muted-foreground">
							This playlist is empty. Add some tracks to get started.
						</p>
					</div>
				</div>
			)}

			{tracks.length > 0 && (
				<div className="space-y-4">
					<TracksTableActions
						playlistId={playlistId}
						playlistName={playlist?.name ?? ""}
						playlistDescription={playlist?.description ?? ""}
						tracks={tracks}
						totalTracks={totalTracks}
						playlistOwnerId={playlist?.owner.id}
					/>
					<TracksTable
						showAlbum
						showCover
						showHeader
						showSubtitle
						tracks={tracks}
					/>
					{hasNextPage && (
						<div className="flex justify-center pt-4">
							<Button
								onClick={() => fetchNextPage()}
								disabled={isFetchingNextPage}
								variant="outline"
							>
								{isFetchingNextPage
									? "Loading..."
									: `Load More (${tracks.length} / ${totalTracks})`}
							</Button>
						</div>
					)}
				</div>
			)}
		</div>
	);
}
