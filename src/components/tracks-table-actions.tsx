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
	playlistTags?: string[];
	totalTracks?: number;
	tracks?: Track[];
	playlistOwnerId?: string;
};

export default function TracksTableActions(props: Props) {
	const { session } = useRouteContext({ from: "/_protected" });
	const isOwner =
		!!props.playlistOwnerId &&
		props.playlistOwnerId === session.user.accountId;

	return (
		<div className="flex items-center gap-4">
			<AddToPlaylistButton />

			{props.playlistId && (
				<EditPlaylistDetailsDialog
					canEditDetails={isOwner}
					currentDescription={props.playlistDescription ?? ""}
					currentName={props.playlistName ?? ""}
					currentTags={props.playlistTags ?? []}
					playlistId={props.playlistId}
				/>
			)}

			{props.playlistId && isOwner && (
				<>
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
