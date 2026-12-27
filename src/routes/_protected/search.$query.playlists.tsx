import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import CardGrid from "~/components/card-grid";
import CardItem from "~/components/card-item";
import { searchItemsQuery } from "~/queries";

export const Route = createFileRoute("/_protected/search/$query/playlists")({
	loader: ({ context, params }) =>
		context.queryClient
			.ensureQueryData(
				searchItemsQuery({ query: params.query, type: "playlist", limit: 50 }),
			)
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { query } = Route.useParams();
	const { data, isPending, isError, error } = useQuery(
		searchItemsQuery({ query, type: "playlist", limit: 50 }),
	);

	if (isError) {
		return <p>{error.message}</p>;
	}

	return (
		<CardGrid
			mobileColumns={2}
			isPending={isPending}
			skeletonCount={10}
			items={data?.playlists.filter((playlist) => playlist !== null)}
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
	);
}
