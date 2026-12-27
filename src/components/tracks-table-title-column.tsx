import { MusicNoteIcon } from "@phosphor-icons/react/dist/ssr";
import { Link } from "@tanstack/react-router";
import { Image } from "@unpic/react";
import { Fragment } from "react/jsx-runtime";
import { cn } from "~/lib/utils";
import type { Track } from "~/types";

type Props = {
	track: Track;
	showAlbum?: boolean;
	showCover?: boolean;
	showSubtitle?: boolean;
	/** Tables without selection have no `#` cell, so the title takes its span. */
	canSelect?: boolean;
};

export default function TracksTableTitleColumn({
	track,
	showAlbum,
	showCover,
	showSubtitle,
	canSelect = true,
}: Props) {
	return (
		<div
			className={cn(
				"flex w-full items-center",
				showAlbum
					? canSelect
						? "col-span-7 max-lg:col-span-11"
						: "col-span-8 max-lg:col-span-12"
					: canSelect
						? "col-span-11 max-lg:col-span-11"
						: "col-span-12",
			)}
		>
			<div className="flex w-full items-center gap-4">
				{showCover &&
					(track.album.images && track.album.images.length > 0 ? (
						<div className="h-10 w-10 shrink-0">
							<Image
								alt={track.name}
								className="h-10 w-10 object-contain"
								height={40}
								src={track.album.images?.[0].url as string}
								width={40}
							/>
						</div>
					) : (
						<div className="flex size-10 items-center justify-center bg-muted">
							<MusicNoteIcon className="size-4 text-muted-foreground" />
						</div>
					))}

				<div className="w-full truncate pr-3">
					<span className="w-10/12 truncate text-sm max-lg:w-full">
						{track.name}
					</span>

					{showSubtitle && (
						<div className="flex w-full flex-wrap items-center gap-1 pr-3 text-xs text-muted-foreground">
							<span className="truncate">
								{track.artists.map((artist, index) => (
									<Fragment key={artist.id + track.id}>
										<Link
											className="hover:underline"
											key={artist.id + track.id}
											params={{ artistId: artist.id }}
											to="/artists/$artistId"
										>
											{artist.name}
										</Link>
										{index !== track.artists.length - 1 && ", "}
									</Fragment>
								))}
							</span>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
