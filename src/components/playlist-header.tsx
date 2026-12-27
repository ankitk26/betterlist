import { DotIcon, MusicNoteIcon } from "@phosphor-icons/react/dist/ssr";
import { formatCount } from "~/lib/pluralize";
import type { getPlaylistById } from "~/server-fns/get-playlist-by-id";
import { MediaHeader } from "./media-header";
import PlaylistDescription from "./playlist-description";

type Props = {
	playlist: NonNullable<Awaited<ReturnType<typeof getPlaylistById>>>;
	trackCount?: number;
};

export default function PlaylistHeader({ playlist, trackCount }: Props) {
	const description = playlist.description;

	return (
		<MediaHeader
			description={
				description && description !== "null" ? (
					<PlaylistDescription description={description} />
				) : undefined
			}
			eyebrow={playlist.type}
			fallbackIcon={<MusicNoteIcon className="size-32 text-muted-foreground" />}
			imageAlt={playlist.name}
			imageUrl={playlist.images?.[0]?.url}
			meta={
				<div className="flex items-center text-sm">
					<span className="text-muted-foreground">
						{playlist.owner?.display_name}
					</span>
					{(trackCount ?? playlist.tracks.length) > 0 && (
						<>
							<DotIcon className="text-muted-foreground" />
							<span className="text-muted-foreground">
								{formatCount(trackCount ?? playlist.tracks.length, "song")}
							</span>
						</>
					)}
				</div>
			}
			title={playlist.name}
		/>
	);
}
