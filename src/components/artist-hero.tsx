import { UserSoundIcon } from "@phosphor-icons/react/dist/ssr";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";
import { MediaHeader, MediaHeaderSkeleton } from "~/components/media-header";
import { formatCount } from "~/lib/pluralize";
import { artistByIdQuery } from "~/queries";
import { Badge } from "./ui/badge";

export default function ArtistHero() {
	const { artistId } = useParams({ from: "/_authenticated/artists/$artistId" });
	const { data: artist, isPending } = useQuery(artistByIdQuery(artistId));

	if (isPending) {
		return (
			<MediaHeaderSkeleton
				lineWidths={["w-3/4", "w-32", "w-16", "w-16", "w-16"]}
			/>
		);
	}

	return (
		<MediaHeader
			description={
				artist?.followers ? (
					<span className="text-sm text-muted-foreground">
						{formatCount(artist.followers.total, "follower")}
					</span>
				) : undefined
			}
			fallbackIcon={<UserSoundIcon className="size-32 text-muted-foreground" />}
			imageAlt={artist?.name}
			imageUrl={artist?.images[0]?.url}
			meta={
				<div className="flex flex-wrap items-center gap-5 text-sm max-lg:gap-2">
					{artist?.genres?.map((genre: string) => (
						<Badge key={genre}>{genre}</Badge>
					))}
				</div>
			}
			title={artist?.name ?? ""}
		/>
	);
}
