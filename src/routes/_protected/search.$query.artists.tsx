import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import CardGrid from "~/components/card-grid";
import CardItem from "~/components/card-item";
import { searchItemsQuery } from "~/queries";

export const Route = createFileRoute("/_protected/search/$query/artists")({
	loader: ({ context, params }) =>
		context.queryClient
			.ensureQueryData(
				searchItemsQuery({ query: params.query, type: "artist", limit: 50 }),
			)
			.catch(() => undefined),
	component: RouteComponent,
});

function RouteComponent() {
	const { query } = Route.useParams();
	const { data, isPending, isError, error } = useQuery(
		searchItemsQuery({ query, type: "artist", limit: 50 }),
	);

	if (isError) {
		return <p>{error.message}</p>;
	}

	return (
		<CardGrid
			mobileColumns={2}
			isPending={isPending}
			skeletonCount={10}
			items={data?.artists}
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
	);
}
