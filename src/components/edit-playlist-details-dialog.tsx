import { SpinnerIcon } from "@phosphor-icons/react/dist/ssr";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { updatePlaylistDetails } from "~/server-fns/update-playlist-details";
import type { Playlist } from "~/types";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";

type Props = {
	playlistId: string;
	currentName: string;
	currentDescription: string;
};

type SaveInput = {
	name: string;
	description: string;
	detailsChanged: boolean;
};

export default function EditPlaylistDetailsDialog({
	playlistId,
	currentName,
	currentDescription,
}: Props) {
	const [playlistName, setPlaylistName] = useState(currentName);
	const [playlistDescription, setPlaylistDescription] =
		useState(currentDescription);
	const [isOpen, setIsOpen] = useState(false);

	const queryClient = useQueryClient();

	const trimmedName = playlistName.trim();
	const trimmedDescription = playlistDescription.trim();
	const detailsChanged =
		trimmedName !== currentName.trim() ||
		trimmedDescription !== currentDescription.trim();
	const canSave = detailsChanged && trimmedName !== "";

	const saveMutation = useMutation({
		mutationFn: async (input: SaveInput) => {
			if (!input.detailsChanged) {
				return { name: currentName, description: currentDescription };
			}

			return updatePlaylistDetails({
				data: {
					id: playlistId,
					name: input.name,
					description: input.description,
				},
			});
		},
		onSuccess: ({ name, description }) => {
			queryClient.setQueryData<Playlist[]>(
				["user_playlists"],
				(oldRecord = []) =>
					oldRecord.map((playlist) =>
						playlist.id === playlistId
							? { ...playlist, name, description }
							: playlist,
					),
			);

			queryClient.setQueryData<Playlist>(
				["playlist", playlistId],
				(oldRecord) =>
					oldRecord ? { ...oldRecord, name, description } : oldRecord,
			);

			setIsOpen(false);
			toast.success("Playlist updated");
		},
		onError: () => {
			toast.error("Something went wrong");
			void queryClient.invalidateQueries({ queryKey: ["user_playlists"] });
			void queryClient.invalidateQueries({
				queryKey: ["playlist", playlistId],
			});
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (canSave && !saveMutation.isPending) {
			saveMutation.mutate({
				name: trimmedName,
				description: trimmedDescription,
				detailsChanged,
			});
		}
	};

	const handleOpenChange = (open: boolean) => {
		setIsOpen(open);
		if (open) {
			setPlaylistName(currentName);
			setPlaylistDescription(currentDescription);
		}
	};

	return (
		<Dialog onOpenChange={handleOpenChange} open={isOpen}>
			<DialogTrigger
				render={
					<Button size="xs" variant="secondary">
						Update playlist details
					</Button>
				}
			/>
			<DialogContent className="sm:max-w-2xl">
				<DialogHeader className="pb-4">
					<DialogTitle>Update Playlist Details</DialogTitle>
				</DialogHeader>
				<form className="space-y-6" onSubmit={handleSubmit}>
					<div className="space-y-3">
						<Label htmlFor="playlist-name">Playlist Name</Label>
						<Input
							autoFocus
							id="playlist-name"
							onChange={(e) => setPlaylistName(e.target.value)}
							placeholder="Enter playlist name..."
							value={playlistName}
						/>
					</div>
					<div className="space-y-3">
						<Label htmlFor="playlist-description">Description</Label>
						<Textarea
							id="playlist-description"
							onChange={(e) => setPlaylistDescription(e.target.value)}
							placeholder="Describe this playlist..."
							value={playlistDescription}
						/>
					</div>
					<div className="flex justify-end gap-3 pt-2">
						<Button
							className="px-6"
							onClick={() => setIsOpen(false)}
							type="button"
							variant="outline"
						>
							Cancel
						</Button>
						<Button
							className="px-6"
							disabled={!canSave || saveMutation.isPending}
							type="submit"
						>
							{saveMutation.isPending ? (
								<SpinnerIcon className="size-4 animate-spin" />
							) : (
								"Save Changes"
							)}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
