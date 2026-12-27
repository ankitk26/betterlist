import { DotIcon } from "@phosphor-icons/react/dist/ssr";
import { useInfiniteQuery } from "@tanstack/react-query";
import { createFileRoute, useRouteContext } from "@tanstack/react-router";
import { useMemo } from "react";
import AddToPlaylistButton from "~/components/add-to-playlist-button";
import DeletePlaylistTracksButton from "~/components/delete-playlist-tracks-button";
import { MediaHeader } from "~/components/media-header";
import SquareCoverPageSkeleton from "~/components/square-cover-page-skeleton";
import TracksTable from "~/components/tracks-table";
import { Button } from "~/components/ui/button";
import { formatCount } from "~/lib/pluralize";
import { likedSongsInfiniteQuery } from "~/queries";
import { LIKED_SONGS_PLAYLIST_ID } from "~/static/constants";

export const Route = createFileRoute("/_authenticated/liked-songs")({
	loader: ({ context }) =>
		context.queryClient
			.fetchInfiniteQuery({ ...likedSongsInfiniteQuery, pages: 1 })
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { session } = useRouteContext({ from: "/_authenticated" });
	const {
		data: tracksData,
		fetchNextPage,
		hasNextPage,
		isFetchingNextPage,
		isPending: isTracksPending,
	} = useInfiniteQuery(likedSongsInfiniteQuery);

	const tracks = useMemo(() => {
		if (!tracksData) {
			return [];
		}
		return tracksData.pages.flatMap((page) => page.tracks);
	}, [tracksData]);

	const totalTracks = tracksData?.pages[0]?.total ?? 0;

	if (isTracksPending) {
		return <SquareCoverPageSkeleton />;
	}

	return (
		<section className="space-y-8">
			<MediaHeader
				eyebrow="Playlist"
				imageAlt="Liked Songs"
				imageUrl="https://t.scdn.co/images/3099b3803ad9496896c43f22fe9be8c4.png"
				meta={
					<div className="flex items-center text-sm">
						<span className="text-muted-foreground">{session.user.name}</span>
						{totalTracks > 0 && (
							<>
								<DotIcon className="text-muted-foreground" />
								<span className="text-muted-foreground">
									{formatCount(totalTracks, "song")}
								</span>
							</>
						)}
					</div>
				}
				title="Liked Songs"
			/>

			<div className="flex flex-wrap items-center gap-4 max-lg:flex-nowrap max-lg:gap-2 max-lg:overflow-x-auto max-lg:[&>*]:shrink-0">
				<AddToPlaylistButton />
				<DeletePlaylistTracksButton playlistId={LIKED_SONGS_PLAYLIST_ID} />
			</div>

			{tracks.length > 0 && (
				<div className="space-y-4">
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

			{tracks.length === 0 && (
				<div className="mt-12 bg-muted p-12 shadow-sm">
					<div className="flex flex-col items-center space-y-3 text-center">
						<p className="text-foreground">No liked songs yet</p>
						<p className="text-sm text-muted-foreground">
							Start liking songs to see them here
						</p>
					</div>
				</div>
			)}
		</section>
	);
}
