import { memo } from "react";
import { playlistEditorStore } from "~/stores/playlist-editor-store";
import { useSelector } from "~/stores/react";
import { Checkbox } from "./ui/checkbox";

type Props = {
	index: number;
	trackId: string;
	canSelect?: boolean;
};

function PureTracksTableRowCheckbox({
	index,
	trackId,
	canSelect = true,
}: Props) {
	// Subscribes to a boolean slice: only this row re-renders when its own
	// selection state flips, not the table.
	const isSelected = useSelector(playlistEditorStore, (s) =>
		s.selectedTrackIds.has(trackId),
	);

	const { add, remove } = playlistEditorStore.actions;
	const select = () => add(trackId);
	const deselect = () => remove(trackId);

	if (!canSelect) {
		return (
			<div className="col-span-1 flex items-center">
				<span className="text-sm text-muted-foreground">{index + 1}</span>
			</div>
		);
	}

	return (
		<div
			className="group/checkbox relative col-span-1 flex cursor-pointer items-center"
			onClick={isSelected ? deselect : select}
		>
			<span
				className={`text-sm text-muted-foreground transition-opacity duration-100 ease-out max-md:opacity-0 ${
					isSelected ? "opacity-0" : "group-hover:opacity-0"
				}`}
			>
				{index + 1}
			</span>
			<div
				className={`pointer-events-none absolute inset-0 flex items-center transition-opacity max-md:opacity-100 ${
					isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
				}`}
			>
				<Checkbox
					checked={isSelected}
					onCheckedChange={(checked) => {
						if (checked) {
							select();
						} else {
							deselect();
						}
					}}
				/>
			</div>
		</div>
	);
}

const TracksTableRowCheckbox = memo(
	PureTracksTableRowCheckbox,
	(prev, next) => prev.trackId === next.trackId && prev.index === next.index,
);

export default TracksTableRowCheckbox;
