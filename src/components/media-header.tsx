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
		<div className="flex items-end gap-6">
			{imageUrl ? (
				<Image
					alt={imageAlt ?? title}
					className="h-64 w-64 object-cover shadow-xl ring-1 ring-border"
					height={256}
					src={imageUrl}
					width={256}
				/>
			) : (
				<div className="flex h-64 w-64 items-center justify-center bg-muted">
					{fallbackIcon}
				</div>
			)}
			<div className="flex flex-col gap-3">
				{eyebrow && (
					<h5 className="text-xs text-muted-foreground uppercase">{eyebrow}</h5>
				)}
				<h2 className="text-5xl font-medium">{title}</h2>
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
		<div className="flex items-end gap-6">
			<Skeleton className="aspect-square w-64" />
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
