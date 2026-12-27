import { Link, useParams, useRouterState } from "@tanstack/react-router";
import { Badge } from "./ui/badge";

const searchFilterTags = [
	{ label: "All", to: "/search/$query" },
	{ label: "Songs", to: "/search/$query/tracks" },
	{ label: "Albums", to: "/search/$query/albums" },
	{ label: "Artists", to: "/search/$query/artists" },
	{ label: "Playlists", to: "/search/$query/playlists" },
] as const;

export default function SearchFilters() {
	const { query } = useParams({ from: "/_protected/search/$query" });
	const pathname = useRouterState({ select: (s) => s.location.pathname });

	return (
		<div className="flex flex-wrap items-center gap-2 text-sm">
			{searchFilterTags.map((tag) => {
				// "All" is the index route; only an exact pathname match is
				// active, otherwise it would highlight for every sub-tab too.
				const href =
					tag.to === "/search/$query"
						? `/search/${encodeURIComponent(query)}`
						: `/search/${encodeURIComponent(query)}${tag.to.replace("/search/$query", "")}`;
				const isActive = pathname === href;

				return (
					<Link
						aria-current={isActive ? "page" : undefined}
						key={tag.label}
						params={{ query }}
						to={tag.to}
					>
						<Badge variant={isActive ? "default" : "secondary"}>
							{tag.label}
						</Badge>
					</Link>
				);
			})}
		</div>
	);
}
