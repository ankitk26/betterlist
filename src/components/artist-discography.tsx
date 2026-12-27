import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { artistDiscographyQuery } from "~/queries";
import CardGrid from "./card-grid";
import CardItem from "./card-item";

export default function ArtistDiscography() {
	const { artistId } = useParams({ from: "/_authenticated/artists/$artistId" });
	const { data, isPending } = useQuery(artistDiscographyQuery(artistId));

	if (!isPending && data && data.length === 0) {
		return null;
	}

	return (
		<div>
			<h4>Discography</h4>
			<CardGrid
				isPending={isPending}
				items={data}
				getItemKey={(album) => album.id}
				renderItem={(album) => {
					const formattedReleaseDate = new Date(
						album.release_date,
					).toLocaleString("en-US", {
						month: "short",
						year: "numeric",
					});

					let formattedSubtitle = "";
					if (album.album_type) {
						formattedSubtitle =
							album.album_type[0].toUpperCase() + album.album_type?.slice(1);
					}

					const subtitle = `${formattedSubtitle} (${formattedReleaseDate})`;
					return (
						<CardItem
							item={{
								id: album.id,
								title: album.name,
								subtitle,
								image: album.images.length > 0 ? album.images[0].url : "",
								type: "albums",
							}}
						/>
					);
				}}
			/>
		</div>
	);
}
