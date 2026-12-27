import { MediaHeaderSkeleton } from "./media-header";
import TracksTableSkeleton from "./tracks-table-skeleton";

export default function SquareCoverPageSkeleton() {
	return (
		<section className="space-y-20">
			<MediaHeaderSkeleton />
			<TracksTableSkeleton />
		</section>
	);
}
