import { SpinnerIcon, XIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import {
	MAX_TAG_LENGTH,
	MAX_TAGS_PER_PLAYLIST,
	normalizePlaylistTag,
	normalizePlaylistTags,
} from "~/lib/playlist-tags";
import { playlistTagsQuery } from "~/queries";
import { updatePlaylistDetails } from "~/server-fns/update-playlist-details";
import { updatePlaylistTags } from "~/server-fns/update-playlist-tags";
import type { Playlist } from "~/types";
import { Badge } from "./ui/badge";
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
	canEditDetails: boolean;
	currentName: string;
	currentDescription: string;
	currentTags: string[];
};

type SaveInput = {
	name: string;
	description: string;
	tags: string[];
	detailsChanged: boolean;
	tagsChanged: boolean;
};

const sortedKey = (tags: string[]) => [...tags].sort().join("\u0000");

export default function EditPlaylistDetailsDialog({
	playlistId,
	canEditDetails,
	currentName,
	currentDescription,
	currentTags,
}: Props) {
	const [playlistName, setPlaylistName] = useState(currentName);
	const [playlistDescription, setPlaylistDescription] =
		useState(currentDescription);
	const [tags, setTags] = useState(currentTags);
	const [draft, setDraft] = useState("");
	const [isOpen, setIsOpen] = useState(false);

	const queryClient = useQueryClient();

	const trimmedName = playlistName.trim();
	const trimmedDescription = playlistDescription.trim();
	const pendingTags = normalizePlaylistTags([...tags, draft]);
	const detailsChanged =
		canEditDetails &&
		(trimmedName !== currentName.trim() ||
			trimmedDescription !== currentDescription.trim());
	const tagsChanged = sortedKey(pendingTags) !== sortedKey(currentTags);
	const hasChanges = detailsChanged || tagsChanged;
	const canSave = hasChanges && (!canEditDetails || trimmedName !== "");

	const saveMutation = useMutation({
		mutationFn: async (input: SaveInput) => {
			const details = input.detailsChanged
				? await updatePlaylistDetails({
						data: {
							id: playlistId,
							name: input.name,
							description: input.description,
						},
					})
				: { name: currentName, description: currentDescription };

			const savedTags = input.tagsChanged
				? await updatePlaylistTags({
						data: { playlistId, tags: input.tags },
					})
				: currentTags;

			return { ...details, tags: savedTags };
		},
		onSuccess: ({ name, description, tags: savedTags }) => {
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

			queryClient.setQueryData<Record<string, string[]>>(
				playlistTagsQuery.queryKey,
				(oldRecord = {}) => {
					const next = { ...oldRecord };
					if (savedTags.length > 0) {
						next[playlistId] = savedTags;
					} else {
						delete next[playlistId];
					}
					return next;
				},
			);

			setIsOpen(false);
			toast.success(canEditDetails ? "Playlist updated" : "Tags updated");
		},
		onError: () => {
			toast.error("Something went wrong");
			void queryClient.invalidateQueries({ queryKey: ["user_playlists"] });
			void queryClient.invalidateQueries({
				queryKey: ["playlist", playlistId],
			});
			void queryClient.invalidateQueries({
				queryKey: playlistTagsQuery.queryKey,
			});
		},
	});

	const addDraft = () => {
		const tag = normalizePlaylistTag(draft);
		if (!tag) return;
		if (!tags.includes(tag) && tags.length < MAX_TAGS_PER_PLAYLIST) {
			setTags([...tags, tag]);
		}
		setDraft("");
	};

	const removeTag = (tag: string) => {
		setTags(tags.filter((existing) => existing !== tag));
	};

	const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === "Enter" || e.key === ",") {
			e.preventDefault();
			addDraft();
		}
	};

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (canSave && !saveMutation.isPending) {
			saveMutation.mutate({
				name: trimmedName,
				description: trimmedDescription,
				tags: pendingTags,
				detailsChanged,
				tagsChanged,
			});
		}
	};

	const handleOpenChange = (open: boolean) => {
		setIsOpen(open);
		if (open) {
			setPlaylistName(currentName);
			setPlaylistDescription(currentDescription);
			setTags(currentTags);
			setDraft("");
		}
	};

	return (
		<Dialog onOpenChange={handleOpenChange} open={isOpen}>
			<DialogTrigger
				render={
					<Button size="xs" variant="secondary">
						{canEditDetails ? "Update playlist details" : "Edit tags"}
					</Button>
				}
			/>
			<DialogContent
				className={canEditDetails ? "sm:max-w-2xl" : "sm:max-w-md"}
			>
				<DialogHeader className="pb-4">
					<DialogTitle>
						{canEditDetails ? "Update Playlist Details" : "Playlist Tags"}
					</DialogTitle>
				</DialogHeader>
				<form className="space-y-6" onSubmit={handleSubmit}>
					{canEditDetails && (
						<>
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
						</>
					)}
					<div className="space-y-3">
						<Label htmlFor="playlist-tag">Tags</Label>
						<Input
							autoFocus={!canEditDetails}
							id="playlist-tag"
							maxLength={MAX_TAG_LENGTH}
							onChange={(e) => setDraft(e.target.value)}
							onKeyDown={handleTagKeyDown}
							placeholder="Type a tag and press Enter..."
							value={draft}
						/>
						<p className="text-xs text-muted-foreground">
							Up to {MAX_TAGS_PER_PLAYLIST} tags, {MAX_TAG_LENGTH} characters
							each. Tags are only yours and help the distribute feature pick the
							right playlist.
						</p>
						{tags.length > 0 && (
							<div className="flex flex-wrap gap-2">
								{tags.map((tag) => (
									<Badge key={tag} variant="secondary">
										{tag}
										<button
											aria-label={`Remove ${tag}`}
											className="cursor-pointer"
											onClick={() => removeTag(tag)}
											type="button"
										>
											<XIcon />
										</button>
									</Badge>
								))}
							</div>
						)}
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
