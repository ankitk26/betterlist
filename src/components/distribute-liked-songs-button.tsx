import {
	ArrowLeftIcon,
	FunnelIcon,
	SpinnerIcon,
	WarningCircleIcon,
} from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { canRoutePlaylist } from "~/lib/playlist-tags";
import { playlistTagsQuery, userPlaylistsQuery } from "~/queries";
import { addTracksToPlaylist } from "~/server-fns/add-tracks-to-playlist";
import { getLikedSongs } from "~/server-fns/get-liked-songs";
import { getPlaylistTrackIds } from "~/server-fns/get-playlist-track-ids";
import {
	routeTracksToPlaylists,
	ROUTE_BATCH_SIZE,
} from "~/server-fns/route-tracks-to-playlists";
import { AddToPlaylistItem } from "./add-to-playlist-item";
import { Button } from "./ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogTitle,
	DialogTrigger,
} from "./ui/dialog";
import { Label } from "./ui/label";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";

// Routing runs server-side via the AI SDK + OpenRouter using
// typeSafe's Jev router (see route-tracks-to-playlists.ts).

type Phase = "select" | "running" | "done";

type CompactTrack = {
	id: string;
	name: string;
	artist: string;
};

type PlaylistResult = {
	id: string;
	name: string;
	tracks: CompactTrack[];
};

type DistributionResult = {
	playlists: PlaylistResult[];
	unmatched: CompactTrack[];
};

type ResultDetail = {
	name: string;
	tracks: CompactTrack[];
};

const MAX_ROUTE_RETRIES = 3;
const RETRY_DELAY_MS = 1500;

export default function DistributeLikedSongsButton() {
	const queryClient = useQueryClient();

	const [isOpen, setIsOpen] = useState(false);
	const [phase, setPhase] = useState<Phase>("select");
	const [selectedPlaylists, setSelectedPlaylists] = useState<Set<string>>(
		new Set(),
	);
	const [progress, setProgress] = useState({
		fetched: 0,
		total: 0,
		routed: 0,
		stage: "fetch" as "fetch" | "route" | "add",
		currentAction: "",
	});
	const [result, setResult] = useState<DistributionResult | null>(null);
	const [detail, setDetail] = useState<ResultDetail | null>(null);

	const { data: allPlaylists, isPending } = useQuery(userPlaylistsQuery);
	const { data: tagsByPlaylist, isPending: isTagsPending } =
		useQuery(playlistTagsQuery);

	const selectedPlaylistInfos = (allPlaylists ?? [])
		.filter((playlist) => selectedPlaylists.has(playlist.id))
		.map((playlist) => ({
			id: playlist.id,
			name: playlist.name ?? "",
			description: playlist.description ?? "",
			tags: tagsByPlaylist?.[playlist.id] ?? [],
		}));

	const togglePlaylistSelection = (playlistId: string) => {
		setSelectedPlaylists((prev) => {
			const next = new Set(prev);
			if (next.has(playlistId)) {
				next.delete(playlistId);
			} else {
				next.add(playlistId);
			}
			return next;
		});
	};

	const resetState = () => {
		setPhase("select");
		setProgress({
			fetched: 0,
			total: 0,
			routed: 0,
			stage: "fetch",
			currentAction: "",
		});
		setResult(null);
		setDetail(null);
	};

	const handleOpenChange = (open: boolean) => {
		if (phase === "running") return; // Don't allow closing mid-run
		setIsOpen(open);
		if (!open) {
			// Reset after a short delay so the UI doesn't flicker during close
			setTimeout(() => resetState(), 200);
		}
	};

	const fetchAllLikedTracks = async () => {
		const collected: CompactTrack[] = [];
		let offset = 0;
		let total = 0;

		while (true) {
			const page = await queryClient.fetchQuery({
				queryKey: ["liked_songs", "distribute_page", offset],
				queryFn: () => getLikedSongs({ data: { offset } }),
				staleTime: 1000 * 60,
			});

			collected.push(
				...page.tracks.map((track) => ({
					id: track.id,
					name: track.name,
					artist: track.artists.map((artist) => artist.name).join(", "),
				})),
			);
			total = page.total;

			setProgress((prev) => ({
				...prev,
				fetched: collected.length,
				total,
				currentAction: "Fetching liked songs...",
			}));

			if (page.nextOffset === null) break;
			offset = page.nextOffset;
		}

		return collected;
	};

	const routeTracks = async (tracks: CompactTrack[]) => {
		const assignments: Record<string, string | null> = {};

		for (let i = 0; i < tracks.length; i += ROUTE_BATCH_SIZE) {
			const batch = tracks.slice(i, i + ROUTE_BATCH_SIZE);

			setProgress((prev) => ({
				...prev,
				stage: "route",
				routed: i + batch.length,
				currentAction: `Routing tracks (${i + batch.length}/${tracks.length})...`,
			}));

			let batchAssignments: Record<string, string | null> | null = null;

			for (let attempt = 1; attempt <= MAX_ROUTE_RETRIES; attempt++) {
				try {
					const response = await routeTracksToPlaylists({
						data: {
							tracks: batch,
							playlists: selectedPlaylistInfos,
						},
					});
					batchAssignments = response.assignments;
					break;
				} catch (error) {
					console.error(error);
					if (attempt === MAX_ROUTE_RETRIES) {
						throw new Error(
							`AI routing failed after ${MAX_ROUTE_RETRIES} attempts: ${error instanceof Error ? error.message : "unknown error"}`,
						);
					}
					await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
				}
			}

			if (batchAssignments) {
				Object.assign(assignments, batchAssignments);
			}
		}

		return { assignments };
	};

	const distributeTracks = async (tracks: CompactTrack[]) => {
		const { assignments } = await routeTracks(tracks);

		const byPlaylist = new Map<string, CompactTrack[]>();
		const unmatched: CompactTrack[] = [];

		for (const track of tracks) {
			const playlistId = assignments[track.id];

			if (playlistId && selectedPlaylists.has(playlistId)) {
				const list = byPlaylist.get(playlistId) ?? [];
				list.push(track);
				byPlaylist.set(playlistId, list);
			} else {
				unmatched.push(track);
			}
		}

		const playlistNameById = new Map(
			selectedPlaylistInfos.map((playlist) => [playlist.id, playlist.name]),
		);

		const addedPerPlaylist: PlaylistResult[] = [];

		const existingTrackIdsByPlaylist = await getPlaylistTrackIds({
			data: { playlistIds: [...byPlaylist.keys()] },
		});

		let skippedAsDuplicates = 0;

		for (const [playlistId, playlistTracks] of byPlaylist) {
			const playlistName =
				playlistNameById.get(playlistId) ?? "Unknown playlist";

			const existingTrackIds = new Set(
				existingTrackIdsByPlaylist[playlistId] ?? [],
			);
			const newTracks = playlistTracks.filter(
				(track) => !existingTrackIds.has(track.id),
			);
			skippedAsDuplicates += playlistTracks.length - newTracks.length;

			if (newTracks.length === 0) continue;

			setProgress((prev) => ({
				...prev,
				stage: "add",
				currentAction: `Adding ${newTracks.length} tracks to "${playlistName}"...`,
			}));

			await addTracksToPlaylist({
				data: {
					playlistIds: [playlistId],
					trackIds: newTracks.map((track) => track.id),
				},
			});

			addedPerPlaylist.push({
				id: playlistId,
				name: playlistName,
				tracks: newTracks,
			});

			setProgress((prev) => ({
				...prev,
				currentAction: `${playlistName} done`,
			}));
		}

		setResult({ playlists: addedPerPlaylist, unmatched });
		setPhase("done");

		// Invalidate queries so the UI reflects the new tracks
		for (const playlistId of selectedPlaylists) {
			queryClient.invalidateQueries({
				queryKey: ["playlist", playlistId],
			});
		}
		queryClient.invalidateQueries({
			queryKey: userPlaylistsQuery.queryKey,
		});
		queryClient.invalidateQueries({
			queryKey: ["liked_songs"],
		});
		queryClient.invalidateQueries({
			queryKey: ["liked_songs_count"],
		});

		if (unmatched.length > 0) {
			toast.info(
				`${unmatched.length} tracks didn't fit any playlist and were skipped`,
			);
		}

		if (skippedAsDuplicates > 0) {
			toast.info(
				`${skippedAsDuplicates} tracks were already in their playlist and were skipped`,
			);
		}
	};

	const handleDistribute = async () => {
		if (selectedPlaylistInfos.length === 0) {
			toast.error("Select at least one playlist");
			return;
		}

		setPhase("running");
		setResult(null);
		setDetail(null);
		setProgress({
			fetched: 0,
			total: 0,
			routed: 0,
			stage: "fetch",
			currentAction: "Fetching liked songs...",
		});

		try {
			const tracks = await fetchAllLikedTracks();

			if (tracks.length === 0) {
				setResult({ playlists: [], unmatched: [] });
				setPhase("done");
				return;
			}

			await distributeTracks(tracks);
		} catch (error) {
			console.error(error);
			setPhase("select");
			toast.error(
				`Distribution failed: ${error instanceof Error ? error.message : "unknown error"}`,
			);
		}
	};

	const canStart = selectedPlaylists.size > 0 && !isTagsPending;

	const progressPercent =
		progress.total > 0
			? Math.min(
					100,
					Math.round(
						((progress.stage === "route" ? progress.routed : progress.fetched) /
							progress.total) *
							100,
					),
				)
			: 0;

	return (
		<Dialog onOpenChange={handleOpenChange} open={isOpen}>
			<DialogTrigger
				render={
					<Button variant="secondary">
						<FunnelIcon className="size-4" />
						Distribute to playlists
					</Button>
				}
			/>

			<DialogContent className="max-w-3xl min-w-2xl min-h-96">
				{phase === "select" && (
					<>
						<DialogTitle>Distribute liked songs into playlists</DialogTitle>
						<DialogDescription>
							Every liked song will be moved into the best matching playlists
							you pick below. Tracks that don't fit anywhere are skipped.
							Playlists need tags or a description to be used.
						</DialogDescription>

						<div className="space-y-3">
							<Label>Target playlists</Label>
							<ScrollArea className="h-64">
								{isPending ? (
									<div className="space-y-2 pr-3">
										<div className="h-16 w-full animate-pulse bg-muted" />
										<div className="h-16 w-full animate-pulse bg-muted" />
										<div className="h-16 w-full animate-pulse bg-muted" />
									</div>
								) : (
									<div className="space-y-2 pr-3">
										{allPlaylists?.map((playlist) => (
											<AddToPlaylistItem
												isDisabled={
													!canRoutePlaylist(
														playlist.description,
														tagsByPlaylist?.[playlist.id] ?? [],
													)
												}
												isSelected={selectedPlaylists.has(playlist.id)}
												key={playlist.id}
												onToggle={togglePlaylistSelection}
												playlist={playlist}
											/>
										))}
									</div>
								)}
							</ScrollArea>
						</div>

						<Separator />

						<DialogFooter>
							<DialogClose render={<Button variant="outline">Cancel</Button>} />
							<Button disabled={!canStart} onClick={handleDistribute}>
								Start distributing
							</Button>
						</DialogFooter>
					</>
				)}

				{phase === "running" && (
					<>
						<DialogTitle>Distributing your liked songs...</DialogTitle>
						<DialogDescription>
							This may take a while depending on how many songs you have.
						</DialogDescription>

						<div className="space-y-4">
							<div className="space-y-2">
								<div className="flex justify-between text-sm">
									<span>{progress.currentAction || "Working..."}</span>
									<span className="text-muted-foreground">
										{progressPercent}%
									</span>
								</div>
								<div className="h-2 w-full overflow-hidden bg-muted">
									<div
										className="h-full bg-primary transition-all"
										style={{ width: `${progressPercent}%` }}
									/>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-3 text-center text-sm">
								<div className="border p-3">
									<div className="text-lg font-medium">{progress.total}</div>
									<div className="text-xs text-muted-foreground">
										Total liked
									</div>
								</div>
								<div className="border p-3">
									<div className="text-lg font-medium">{progress.fetched}</div>
									<div className="text-xs text-muted-foreground">Fetched</div>
								</div>
								<div className="border p-3">
									<div className="text-lg font-medium">{progress.routed}</div>
									<div className="text-xs text-muted-foreground">Routed</div>
								</div>
							</div>

							<div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
								<SpinnerIcon className="size-4 animate-spin" />
								Please keep this dialog open
							</div>
						</div>
					</>
				)}

				{phase === "done" && result && (
					<>
						{detail ? (
							<>
								<div className="flex items-center justify-between">
									<Button
										className="mr-auto"
										onClick={() => setDetail(null)}
										size="sm"
										variant="ghost"
									>
										<ArrowLeftIcon className="size-4" />
										Back
									</Button>
									<span className="text-sm text-muted-foreground">
										{detail.tracks.length} tracks
									</span>
								</div>
								<DialogTitle className="line-clamp-1">
									{detail.name}
								</DialogTitle>
								<ScrollArea className="h-72">
									<div className="space-y-1 pr-3">
										{detail.tracks.map((track, index) => (
											<div
												className="flex items-center justify-between text-sm"
												key={`${track.id}-${index}`}
											>
												<span className="line-clamp-1 font-medium">
													{track.name}
												</span>
												<span className="ml-4 line-clamp-1 text-muted-foreground">
													{track.artist}
												</span>
											</div>
										))}
									</div>
								</ScrollArea>
							</>
						) : (
							<>
								<DialogTitle>Distribution complete</DialogTitle>
								<DialogDescription>
									{result.playlists.length > 0
										? "Your liked songs have been distributed. Click a playlist to see its tracks."
										: "No tracks could be added to the selected playlists."}
								</DialogDescription>

								<div className="space-y-2">
									<Label>Added per playlist</Label>
									{result.playlists.length > 0 ? (
										<div className="space-y-1">
											{result.playlists.map((playlist) => (
												<button
													className="flex w-full cursor-pointer items-center justify-between border p-2 text-left text-sm transition-colors hover:bg-accent/50"
													key={playlist.id}
													onClick={() =>
														setDetail({
															name: playlist.name,
															tracks: playlist.tracks,
														})
													}
													type="button"
												>
													<span className="line-clamp-1">{playlist.name}</span>
													<span className="text-muted-foreground">
														{playlist.tracks.length} tracks
													</span>
												</button>
											))}
										</div>
									) : (
										<p className="text-sm text-muted-foreground">
											No tracks were added.
										</p>
									)}
								</div>

								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<WarningCircleIcon className="size-4 text-yellow-500" />
										<Label>Tracks that didn't get placed</Label>
									</div>
									{result.unmatched.length > 0 ? (
										<button
											className="flex w-full cursor-pointer items-center justify-between border border-yellow-500/40 bg-yellow-500/5 p-2 text-left text-sm transition-colors hover:bg-accent/50"
											onClick={() =>
												setDetail({
													name: "Unplaced tracks",
													tracks: result.unmatched,
												})
											}
											type="button"
										>
											<span>{result.unmatched.length} tracks</span>
											<span className="text-muted-foreground">View list</span>
										</button>
									) : (
										<p className="text-sm text-muted-foreground">
											Every track found a playlist.
										</p>
									)}
								</div>
							</>
						)}

						<DialogFooter>
							<Button onClick={() => handleOpenChange(false)}>Done</Button>
						</DialogFooter>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
