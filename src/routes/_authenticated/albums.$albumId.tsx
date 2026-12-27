import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import AlbumHeader from "~/components/album-header";
import SquareCoverPageSkeleton from "~/components/square-cover-page-skeleton";
import TracksTable from "~/components/tracks-table";
import TracksTableActions from "~/components/tracks-table-actions";
import { albumByIdQuery } from "~/queries";

export const Route = createFileRoute("/_authenticated/albums/$albumId")({
	loader: ({ context, params }) =>
		context.queryClient
			.ensureQueryData(albumByIdQuery(params.albumId))
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { albumId } = Route.useParams();
	const { data: album, isPending } = useQuery(albumByIdQuery(albumId));

	if (isPending) {
		return <SquareCoverPageSkeleton />;
	}

	return (
		<div className="space-y-8">
			{album && <AlbumHeader album={album} />}

			<div className="space-y-4">
				<TracksTableActions />
				<div>
					<TracksTable
						showHeader
						showSubtitle
						tracks={album ? album.tracks.items : []}
					/>
				</div>
			</div>
		</div>
	);
}
