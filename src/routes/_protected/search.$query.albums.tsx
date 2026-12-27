import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import CardGrid from "~/components/card-grid";
import CardItem from "~/components/card-item";
import { searchItemsQuery } from "~/queries";

export const Route = createFileRoute("/_protected/search/$query/albums")({
	loader: ({ context, params }) =>
		context.queryClient
			.ensureQueryData(
				searchItemsQuery({ query: params.query, type: "album", limit: 50 }),
			)
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { query } = Route.useParams();
	const { data, isPending, isError, error } = useQuery(
		searchItemsQuery({ query, type: "album", limit: 50 }),
	);

	if (isError) {
		return <p>{error.message}</p>;
	}

	return (
		<CardGrid
			mobileColumns={2}
			isPending={isPending}
			skeletonCount={10}
			items={data?.albums}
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
	);
}
