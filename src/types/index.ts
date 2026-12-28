interface Image {
	height: number | null;
	url: string;
	width: number | null;
}

/**
 * One page of items from a Spotify list endpoint (`/me/tracks`,
 * `/me/playlists`, `/search`, ...): `items` are this page's entries,
 * `total` is the count across all pages, and `next` is the URL of the
 * next page (null on the last one). Narrow with `Pick` when a caller
 * only needs part of it.
 */
export interface PaginatedItems<T> {
	items: T[];
	total: number;
	next: string | null;
}

/** An entry in a playlist's track list (`/playlists/{id}/items`). */
export interface PlaylistItem {
	added_at: string;
	track: Track;
}

export interface Album {
	id: string;
	name: string;
	artists: Artist[];
	images: Image[];
	album_type?: string;
	release_date: string;
	tracks: Pick<PaginatedItems<Track>, "items" | "total">;
}

export interface Artist {
	id: string;
	name: string;
	images: Image[];
	followers?: {
		total: number;
	};
	genres?: string[];
}

export interface Track {
	id: string;
	name: string;
	album: Album;
	artists: Artist[];
	duration_ms: number;
	preview_url: string;
	/** Spotify URI, e.g. `spotify:track:4uLU6hMCjMI75M1A2tKUQB`. */
	uri: string;
}

export interface Playlist {
	description?: string;
	id: string;
	images: Image[] | null;
	name: string;
	owner: {
		id: string;
		display_name?: string;
	};
	items?: PlaylistItem[];
	tracks: PaginatedItems<PlaylistItem>;
	type: string;
	total?: number;
}
