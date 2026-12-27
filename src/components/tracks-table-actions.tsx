import { useRouteContext } from "@tanstack/react-router";
import type { Track } from "~/types";
import AddToPlaylistButton from "./add-to-playlist-button";
import DeletePlaylistTracksButton from "./delete-playlist-tracks-button";
import EditPlaylistDetailsDialog from "./edit-playlist-details-dialog";
import RemoveDuplicatesButton from "./remove-duplicates-button";
import RemovePlaylistRangeDialog from "./remove-playlist-range-dialog";

type Props = {
	playlistId?: string;
	playlistName?: string;
	playlistDescription?: string;
	totalTracks?: number;
	tracks?: Track[];
	playlistOwnerId?: string;
};

export default function TracksTableActions(props: Props) {
	const { session } = useRouteContext({ from: "/_authenticated" });
	const isOwner =
		!!props.playlistOwnerId && props.playlistOwnerId === session.user.accountId;

	return (
		<div className="flex flex-wrap items-center gap-4 max-lg:flex-nowrap max-lg:gap-2 max-lg:overflow-x-auto max-lg:[&>*]:shrink-0">
			<AddToPlaylistButton />

			{props.playlistId && isOwner && (
				<>
					<EditPlaylistDetailsDialog
						currentDescription={props.playlistDescription ?? ""}
						currentName={props.playlistName ?? ""}
						playlistId={props.playlistId}
					/>
					<RemovePlaylistRangeDialog
						playlistId={props.playlistId}
						totalTracks={props.totalTracks ?? 0}
					/>
					<DeletePlaylistTracksButton playlistId={props.playlistId} />
					<RemoveDuplicatesButton
						playlistId={props.playlistId}
						tracks={props.tracks ?? []}
					/>
				</>
			)}
		</div>
	);
}
