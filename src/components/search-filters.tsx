import { Link, useParams } from "@tanstack/react-router";
import { Badge } from "./ui/badge";

const searchFilterTags = [
	{ link: "", label: "All" },
	{ link: "/tracks", label: "Songs" },
	{ link: "/albums", label: "Albums" },
	{ link: "/artists", label: "Artists" },
	{ link: "/playlists", label: "Playlists" },
];

export default function SearchFilters() {
	const { query } = useParams({ from: "/_protected/search/$query" });

	return (
		<div className="flex flex-wrap items-center gap-2 text-sm">
			{searchFilterTags.map((tag) => {
				const href = `/search/$query/${tag.link}`;
				return (
					<Link key={tag.label} params={{ query }} to={href}>
						<Badge variant="secondary">{tag.label}</Badge>
					</Link>
				);
			})}
		</div>
	);
}
