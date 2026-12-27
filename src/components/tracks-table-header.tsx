import { cn } from "~/lib/utils";
import {
	hasSelectedTracks,
	playlistEditorStore,
	selectedTrackCount,
} from "~/stores/playlist-editor-store";
import { useSelector } from "~/stores/react";
import type { Track } from "~/types";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";

export default function TracksTableHeader({
	showAlbum,
	tracks,
	canSelect = true,
}: {
	showAlbum: boolean;
	tracks: Track[];
	canSelect?: boolean;
}) {
	// Derived atoms: this header only re-renders when the count crosses a
	// threshold, not on every individual selection write.
	const selectedCount = useSelector(selectedTrackCount);
	const areTracksSelected = useSelector(hasSelectedTracks);
	const areAllTracksSelected = selectedCount === tracks.length;

	const { addAll, clearAll } = playlistEditorStore.actions;

	return (
		<>
			<header className="grid grid-cols-12 gap-2 p-4 pb-1 text-muted-foreground max-md:gap-1 max-md:px-2">
				{canSelect && (
					<div className="group relative col-span-1 flex items-center text-left font-medium tracking-wider uppercase">
						<span
							className={`text-sm text-muted-foreground transition-opacity duration-100 ease-out max-md:opacity-0 ${
								areTracksSelected ? "opacity-0" : "group-hover:opacity-0"
							}`}
						>
							#
						</span>
						<div
							className={`absolute inset-0 flex items-center transition-opacity max-md:opacity-100 ${
								areTracksSelected
									? "opacity-100"
									: "opacity-0 group-hover:opacity-100"
							}`}
						>
							<Checkbox
								checked={areAllTracksSelected}
								onCheckedChange={(checked) => {
									if (checked) {
										addAll(tracks.map((track) => track.id));
									} else {
										clearAll();
									}
								}}
							/>
						</div>
					</div>
				)}

				<div
					className={cn(
						"text-left text-sm font-medium",
						showAlbum
							? canSelect
								? "col-span-7 max-md:col-span-11"
								: "col-span-8 max-md:col-span-12"
							: canSelect
								? "col-span-11 max-md:col-span-11"
								: "col-span-12",
					)}
				>
					Title
				</div>

				{showAlbum && (
					<div className="col-span-4 text-left text-sm font-medium max-md:hidden">
						Album
					</div>
				)}
			</header>

			{/* Divider */}
			<Separator />
		</>
	);
}
