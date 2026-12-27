import { Image } from "@unpic/react";
import type { ReactNode } from "react";
import { cn } from "~/lib/utils";
import { Skeleton } from "./ui/skeleton";

type MediaHeaderProps = {
	title: string;
	/** Square cover URL; when missing, `fallbackIcon` is shown instead. */
	imageUrl?: string | null;
	imageAlt?: string;
	/** Icon shown in place of the cover when there is no image. */
	fallbackIcon?: ReactNode;
	/** Small uppercase label above the title (e.g. album type). */
	eyebrow?: string;
	/** Optional content between the title and the meta row (e.g. description). */
	description?: ReactNode;
	/** Rows under the title: artist link, year, song counts, owner, ... */
	meta?: ReactNode;
};

/**
 * Shared page header for playlist/album/artist/liked-songs pages:
 * a square cover with an icon fallback plus a title/meta column.
 * Previously copy-pasted in four places.
 */
export function MediaHeader({
	title,
	imageUrl,
	imageAlt,
	fallbackIcon,
	eyebrow,
	description,
	meta,
}: MediaHeaderProps) {
	return (
		<div className="flex items-end gap-6 max-lg:flex-col max-lg:items-stretch max-lg:gap-5">
			{imageUrl ? (
				<Image
					alt={imageAlt ?? title}
					className="h-64 w-64 object-cover shadow-xl ring-1 ring-border max-lg:mx-auto max-lg:h-auto max-lg:w-[min(75%,20rem)] max-lg:shadow-none max-lg:ring-0"
					height={256}
					src={imageUrl}
					width={256}
				/>
			) : (
				<div className="flex h-64 w-64 items-center justify-center bg-muted max-lg:mx-auto max-lg:aspect-square max-lg:h-auto max-lg:w-[min(75%,20rem)] max-lg:[&>svg]:size-24">
					{fallbackIcon}
				</div>
			)}
			<div className="flex min-w-0 flex-col gap-3 max-lg:w-full">
				{eyebrow && (
					<h5 className="text-xs text-muted-foreground uppercase">{eyebrow}</h5>
				)}
				<h2 className="text-5xl font-medium max-lg:text-3xl">{title}</h2>
				{description}
				{meta}
			</div>
		</div>
	);
}

type MediaHeaderSkeletonProps = {
	/** Width classes for the skeleton rows, top to bottom. */
	lineWidths?: string[];
};

/** Loading placeholder matching MediaHeader's layout. */
export function MediaHeaderSkeleton({
	lineWidths = ["w-32", "w-3/4", "w-32", "w-32", "w-32"],
}: MediaHeaderSkeletonProps) {
	return (
		<div className="flex items-end gap-6 max-lg:flex-col max-lg:items-stretch max-lg:gap-5">
			<Skeleton className="aspect-square w-64 max-lg:mx-auto max-lg:w-[min(75%,20rem)]" />
			<div className="flex-1 space-y-4">
				{lineWidths.map((width, index) => (
					<Skeleton
						className={cn("h-6", width)}
						key={`header_skeleton_${index}`}
					/>
				))}
			</div>
		</div>
	);
}
