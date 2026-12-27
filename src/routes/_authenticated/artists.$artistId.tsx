import { createFileRoute } from "@tanstack/react-router";
import ArtistAlbumGroup from "~/components/artist-album-group";
import ArtistDiscography from "~/components/artist-discography";
import ArtistHero from "~/components/artist-hero";
import ArtistTopTracks from "~/components/artist-top-tracks";
import {
	artistAlbumGroupQuery,
	artistByIdQuery,
	artistDiscographyQuery,
	artistTopTracksQuery,
} from "~/queries";

export const Route = createFileRoute("/_authenticated/artists/$artistId")({
	loader: ({ context, params }) => {
		const { artistId } = params;
		const { queryClient } = context;
		return Promise.all([
			queryClient.ensureQueryData(artistByIdQuery(artistId)),
			queryClient.ensureQueryData(artistTopTracksQuery(artistId)),
			queryClient.ensureQueryData(artistDiscographyQuery(artistId)),
			queryClient.ensureQueryData(
				artistAlbumGroupQuery({ artistId, group: "appears_on" }),
			),
			queryClient.ensureQueryData(
				artistAlbumGroupQuery({ artistId, group: "compilation" }),
			),
		]).catch(() => undefined);
	},
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-12">
			<ArtistHero />
			<div className="space-y-16">
				<ArtistTopTracks />
				<ArtistDiscography />
				<ArtistAlbumGroup group="appears_on" title="Appears On" />
				<ArtistAlbumGroup group="compilation" title="Compilation" />
			</div>
		</div>
	);
}
