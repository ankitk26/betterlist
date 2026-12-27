import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import TracksTable from "~/components/tracks-table";
import TracksTableSkeleton from "~/components/tracks-table-skeleton";
import { searchItemsQuery } from "~/queries";

export const Route = createFileRoute("/_protected/search/$query/tracks")({
	loader: ({ context, params }) =>
		context.queryClient
			.ensureQueryData(
				searchItemsQuery({ query: params.query, type: "track", limit: 50 }),
			)
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { query } = Route.useParams();
	const { data, isPending, isError, error } = useQuery(
		searchItemsQuery({ query, type: "track", limit: 50 }),
	);

	if (isPending) {
		return <TracksTableSkeleton />;
	}

	if (isError) {
		return <p>{error.message}</p>;
	}

	if (!data) {
		return null;
	}

	return (
		<TracksTable
			showCover
			showSubtitle
			tracks={data.tracks ?? []}
			canSelect={false}
		/>
	);
}
