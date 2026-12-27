import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";
import StatsWrapped from "~/components/stats-wrapped";
import { Skeleton } from "~/components/ui/skeleton";
import { userTopArtistsQuery, userTopTracksQuery } from "~/queries";

export const Route = createFileRoute("/_protected/")({
	loader: ({ context }) => {
		const { queryClient } = context;
		const ranges = ["short_term", "medium_term", "long_term"] as const;
		return Promise.all(
			ranges.flatMap((range) => [
				queryClient.ensureQueryData(userTopTracksQuery({ limit: 5, range })),
				queryClient.ensureQueryData(userTopArtistsQuery({ range })),
			]),
		).catch(() => undefined);
	},
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<section className="flex w-full flex-col items-stretch">
			<h1 className="mb-5 text-xl font-medium">Your Stats</h1>
			<div className="grid gap-4 md:grid-cols-3">
				<Suspense
					fallback={
						<>
							<Skeleton className="h-140" />
							<Skeleton className="h-140" />
							<Skeleton className="h-140" />
						</>
					}
				>
					<StatsWrapped range="short_term" />
					<StatsWrapped range="medium_term" />
					<StatsWrapped range="long_term" />
				</Suspense>
			</div>
		</section>
	);
}
