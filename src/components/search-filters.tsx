import { cn } from "cn";
import { Badge } from "./ui/badge";

export const searchFilterTags = [
	{ label: "All", type: "all" },
	{ label: "Songs", type: "tracks" },
	{ label: "Albums", type: "albums" },
	{ label: "Artists", type: "artists" },
	{ label: "Playlists", type: "playlists" },
] as const;

export type SearchType = (typeof searchFilterTags)[number]["type"];

type Props = {
	activeType: SearchType;
	/** Non-interactive until there is a query to filter by. */
	disabled?: boolean;
	onTypeChange?: (type: SearchType) => void;
};

export default function SearchFilters({
	activeType,
	disabled = false,
	onTypeChange,
}: Props) {
	return (
		<div
			className={cn(
				"flex flex-wrap items-center gap-2 text-sm",
				disabled && "pointer-events-none opacity-50",
			)}
			aria-disabled={disabled}
			role="tablist"
			aria-label="Search filters"
		>
			{searchFilterTags.map((tag) => {
				const isActive = activeType === tag.type;

				return (
					<button
						aria-current={isActive ? "true" : undefined}
						aria-selected={isActive}
						className="border-0 bg-transparent p-0"
						key={tag.label}
						onClick={() => onTypeChange?.(tag.type)}
						role="tab"
						type="button"
					>
						<Badge variant={isActive ? "default" : "secondary"}>
							{tag.label}
						</Badge>
					</button>
				);
			})}
		</div>
	);
}
