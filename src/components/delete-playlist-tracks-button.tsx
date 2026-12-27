import { SpinnerIcon } from "@phosphor-icons/react/dist/ssr";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "~/components/ui/toast";
import { pluralNoun } from "~/lib/pluralize";
import {
	invalidateLikedSongs,
	invalidatePlaylistData,
} from "~/lib/query-invalidation";
import { cn } from "~/lib/utils";
import { deleteTracksFromPlaylist } from "~/server-fns/delete-tracks-from-playlist";
import { updateLikedTracks } from "~/server-fns/update-liked-tracks";
import { LIKED_SONGS_PLAYLIST_ID } from "~/static/constants";
import {
	hasSelectedTracks,
	playlistEditorStore,
	selectedTrackCount,
} from "~/stores/playlist-editor-store";
import { useSelector } from "~/stores/react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";

export default function DeletePlaylistTracksButton({
	playlistId,
}: {
	playlistId: string;
}) {
	const [isOpen, setIsOpen] = useState(false);
	// Subscribe to derived slices only; the selected ids are read imperatively
	// from the store when the mutation runs, so re-ticking rows never re-renders
	// this dialog.
	const selectedCount = useSelector(selectedTrackCount);
	const isTracksSelected = useSelector(hasSelectedTracks);

	const queryClient = useQueryClient();

	const { clearAll } = playlistEditorStore.actions;

	const deleteTracksMutation = useMutation({
		mutationFn: deleteTracksFromPlaylist,
		onSuccess: () => {
			toast("Deleting tracks");
			invalidatePlaylistData(queryClient, playlistId);
			clearAll();
			setIsOpen(false);
			toast.success("Tracks deleted");
		},
		onError: (error) => {
			toast.error("Failed to remove tracks. Please try again.");
			console.error("Error deleting tracks:", error);
		},
	});

	const updateLikedTracksMutation = useMutation({
		mutationFn: updateLikedTracks,
		onSuccess: () => {
			toast("Deleting tracks");
			invalidateLikedSongs(queryClient);
			clearAll();
			setIsOpen(false);
			toast.success("Tracks deleted");
		},
		onError: (error) => {
			toast.error("Failed to remove tracks. Please try again.");
			console.error("Error deleting tracks:", error);
		},
	});

	const isRemoving =
		deleteTracksMutation.isPending || updateLikedTracksMutation.isPending;

	const handleDeleteTracks = () => {
		const selectedTrackIds = [...playlistEditorStore.get().selectedTrackIds];

		if (playlistId !== LIKED_SONGS_PLAYLIST_ID) {
			deleteTracksMutation.mutate({
				data: {
					playlistId,
					trackIds: selectedTrackIds,
				},
			});
			return;
		}

		updateLikedTracksMutation.mutate({
			data: { trackIds: selectedTrackIds, action: "DELETE" },
		});
	};

	return (
		<AlertDialog open={isOpen} onOpenChange={setIsOpen}>
			<AlertDialogTrigger
				render={
					<Button disabled={!isTracksSelected} size="xs" variant="destructive">
						Remove from playlist
					</Button>
				}
			/>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Remove tracks from playlist</AlertDialogTitle>
					<AlertDialogDescription>
						Are you sure you want to remove {selectedCount}{" "}
						{pluralNoun(selectedCount, "track")} from this playlist? This action
						cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel
						disabled={
							deleteTracksMutation.isPending ||
							updateLikedTracksMutation.isPending
						}
					>
						Cancel
					</AlertDialogCancel>
					<AlertDialogAction
						className="relative"
						disabled={
							deleteTracksMutation.isPending ||
							updateLikedTracksMutation.isPending
						}
						onClick={handleDeleteTracks}
						variant="destructive"
					>
						<span
							className={cn(
								"flex items-center gap-[inherit]",
								isRemoving && "invisible",
							)}
						>
							Remove tracks
						</span>
						{isRemoving && (
							<SpinnerIcon className="absolute top-1/2 left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 animate-spin" />
						)}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}
