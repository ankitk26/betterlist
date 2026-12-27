import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { artistAlbumGroupQuery } from "~/queries";
import CardGrid from "./card-grid";
import CardItem from "./card-item";

type Props = {
	title: string;
	group: "album" | "single" | "compilation" | "appears_on";
};

export default function ArtistAlbumGroup({ title, group }: Props) {
	const { artistId } = useParams({ from: "/_authenticated/artists/$artistId" });
	const { data, isPending } = useQuery(
		artistAlbumGroupQuery({ artistId, group }),
	);

	if (!isPending && data && data.length === 0) {
		return null;
	}

	return (
		<div>
			<h4>{title}</h4>
			<CardGrid
				isPending={isPending}
				items={data}
				getItemKey={(album) => album.id}
				renderItem={(album) => (
					<CardItem
						item={{
							id: album.id,
							title: album.name,
							subtitle: album.artists[0].name ?? "",
							image: album.images.length > 0 ? album.images[0].url : "",
							type: "albums",
						}}
					/>
				)}
			/>
		</div>
	);
}
