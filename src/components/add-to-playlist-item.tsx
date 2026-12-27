import { MusicNoteIcon } from "@phosphor-icons/react/dist/ssr";
import { cn } from "cn";
import type { Playlist } from "~/types";
import { Checkbox } from "./ui/checkbox";

type Props = {
	playlist: Playlist;
	isSelected: boolean;
	isDisabled: boolean;
	onToggle: (playlistId: string) => void;
};

export function AddToPlaylistItem({
	playlist,
	isSelected,
	isDisabled,
	onToggle,
}: Props) {
	const coverImage = playlist.images?.[0]?.url;

	return (
		// A label wrapping the checkbox gives the whole row one activation
		// path, so a tap on the checkbox and a tap on the card can't both
		// toggle it.
		<label
			data-slot="card"
			data-size="sm"
			className={cn(
				"group/card flex flex-row items-center gap-3 overflow-hidden rounded-none border p-3 text-xs/relaxed text-card-foreground ring-1 ring-foreground/10 transition-colors hover:bg-accent/50",
				isSelected
					? "border-primary bg-primary/10"
					: "border-border bg-card hover:border-accent-foreground/20",
				isDisabled && "cursor-not-allowed opacity-50",
			)}
		>
			<Checkbox
				checked={isSelected}
				className="shrink-0"
				disabled={isDisabled}
				onCheckedChange={() => onToggle(playlist.id)}
			/>
			{coverImage ? (
				<img
					src={coverImage}
					alt={`${playlist.name} cover`}
					className="h-12 w-12 object-cover"
				/>
			) : (
				<div className="flex h-12 w-12 shrink-0 items-center justify-center bg-muted">
					<MusicNoteIcon className="text-muted-foreground" />
				</div>
			)}
			<span className="min-w-0 flex-1">
				<span className="line-clamp-1 block text-sm font-medium">
					{playlist.name}
				</span>
			</span>
		</label>
	);
}
