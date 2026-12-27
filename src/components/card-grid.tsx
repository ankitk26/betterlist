import { Fragment } from "react";
import type { ReactNode } from "react";
import { Skeleton } from "./ui/skeleton";

const GRID_CLASSES =
	"mt-4 grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] items-stretch gap-8 max-lg:gap-4";

/** Static class map so Tailwind can see the variants at build time. */
const MOBILE_COLUMN_CLASSES = {
	2: "max-lg:grid-cols-2",
	3: "max-lg:grid-cols-3",
} as const;

type CardGridProps<T> = {
	items: readonly T[] | undefined;
	/** Shows matching skeleton cards while true. Defaults to false. */
	isPending?: boolean;
	/** Number of skeleton cards shown while pending. */
	skeletonCount?: number;
	/** Maps one item to its card element. */
	renderItem?: (item: T, index: number) => ReactNode;
	/** Stable React key for one item. Defaults to the index. */
	getItemKey?: (item: T, index: number) => string;
	/** Fixed column count on small screens instead of auto-fill. */
	mobileColumns?: keyof typeof MOBILE_COLUMN_CLASSES;
};

/**
 * Responsive card grid shared by every card list (discography, search
 * results, ...). Renders matching skeletons while pending and nothing at all
 * when the list is empty or missing, so callers only supply data and a
 * renderer and the grid classes live in exactly one place.
 */
export default function CardGrid<T>({
	items,
	isPending = false,
	skeletonCount = 5,
	renderItem,
	getItemKey = (_, index) => `card_${index}`,
	mobileColumns,
}: CardGridProps<T>) {
	const classes = [
		GRID_CLASSES,
		mobileColumns && MOBILE_COLUMN_CLASSES[mobileColumns],
	]
		.filter(Boolean)
		.join(" ");

	if (isPending) {
		return (
			<div className={classes}>
				{Array.from({ length: skeletonCount }, (_, index) => (
					<Skeleton
						className="col-span-1 aspect-square w-full"
						key={`skeleton_${index}`}
					/>
				))}
			</div>
		);
	}

	if (!items || items.length === 0 || !renderItem) {
		return null;
	}

	return (
		<div className={classes}>
			{items.map((item, index) => (
				<Fragment key={getItemKey(item, index)}>
					{renderItem(item, index)}
				</Fragment>
			))}
		</div>
	);
}
