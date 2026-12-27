import { DotIcon, VinylRecordIcon } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@tanstack/react-router";
import { formatCount } from "~/lib/pluralize";
import type { getAlbumById } from "~/server-fns/get-album-by-id";
import { MediaHeader } from "./media-header";

type Props = {
	album: NonNullable<Awaited<ReturnType<typeof getAlbumById>>>;
};

export default function AlbumHeader({ album }: Props) {
	return (
		<MediaHeader
			eyebrow={album.album_type}
			fallbackIcon={
				<VinylRecordIcon className="size-32 text-muted-foreground" />
			}
			imageAlt={album.name}
			imageUrl={album.images?.[0]?.url}
			meta={
				<div className="flex items-center text-sm">
					<Link
						className="text-muted-foreground hover:underline"
						params={{ artistId: album.artists[0].id }}
						to="/artists/$artistId"
					>
						{album.artists[0].name}
					</Link>
					<DotIcon className="text-muted-foreground" />
					<span className="text-muted-foreground">
						{new Date(album.release_date).getFullYear()}
					</span>
					{album.tracks && album.tracks.items.length > 0 && (
						<>
							<DotIcon className="text-muted-foreground" />
							<span className="text-muted-foreground">
								{formatCount(album.tracks.total, "song")}
							</span>
						</>
					)}
				</div>
			}
			title={album.name}
		/>
	);
}
