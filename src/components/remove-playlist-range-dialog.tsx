import { SpinnerIcon } from "@phosphor-icons/react/dist/ssr";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type React from "react";
import { useState } from "react";
import { toast } from "sonner";
import { removePlaylistRange } from "~/server-fns/remove-playlist-range";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

type Props = {
	playlistId: string;
	totalTracks: number;
};

export default function RemovePlaylistRangeDialog({
	playlistId,
	totalTracks,
}: Props) {
	const [fromRow, setFromRow] = useState("");
	const [toRow, setToRow] = useState("");
	const [isOpen, setIsOpen] = useState(false);

	const queryClient = useQueryClient();

	const from = Number(fromRow);
	const to = Number(toRow);
	const isValid =
		Number.isInteger(from) &&
		Number.isInteger(to) &&
		from >= 1 &&
		to >= from &&
		to <= totalTracks;

	const removeRangeMutation = useMutation({
		mutationFn: removePlaylistRange,
		onSuccess: ({ removed }) => {
			void queryClient.invalidateQueries({
				queryKey: ["playlist", playlistId],
			});
			void queryClient.invalidateQueries({ queryKey: ["user_playlists"] });

			setIsOpen(false);
			toast.success(`Removed ${removed} ${removed === 1 ? "track" : "tracks"}`);
		},
		onError: (error) => {
			toast.error("Couldn't remove those rows", {
				description: error.message,
			});
		},
	});

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (isValid && !removeRangeMutation.isPending) {
			removeRangeMutation.mutate({
				data: { playlistId, from, to },
			});
		}
	};

	const handleOpenChange = (open: boolean) => {
		setIsOpen(open);
		if (open) {
			setFromRow("");
			setToRow("");
		}
	};

	return (
		<Dialog onOpenChange={handleOpenChange} open={isOpen}>
			<DialogTrigger
				render={
					<Button size="xs" variant="destructive">
						Remove range
					</Button>
				}
			/>
			<DialogContent className="sm:max-w-md">
				<DialogHeader className="pb-4">
					<DialogTitle>Remove Tracks by Row</DialogTitle>
					<DialogDescription>
						Removes every track from the first row to the last row, inclusive.
						Row numbers match the table.
					</DialogDescription>
				</DialogHeader>
				<form className="space-y-6" onSubmit={handleSubmit}>
					<div className="grid grid-cols-2 gap-3">
						<div className="space-y-3">
							<Label htmlFor="range-from">From row</Label>
							<Input
								autoFocus
								id="range-from"
								max={totalTracks}
								min={1}
								onChange={(e) => setFromRow(e.target.value)}
								type="number"
								value={fromRow}
							/>
						</div>
						<div className="space-y-3">
							<Label htmlFor="range-to">To row</Label>
							<Input
								id="range-to"
								max={totalTracks}
								min={1}
								onChange={(e) => setToRow(e.target.value)}
								type="number"
								value={toRow}
							/>
						</div>
					</div>
					<p className="text-xs text-muted-foreground">
						Rows 1 to {totalTracks}. A range is refused if any of its tracks
						also appear outside it.
					</p>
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
							disabled={!isValid || removeRangeMutation.isPending}
							type="submit"
							variant="destructive"
						>
							{removeRangeMutation.isPending ? (
								<SpinnerIcon className="size-4 animate-spin" />
							) : (
								"Remove tracks"
							)}
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
