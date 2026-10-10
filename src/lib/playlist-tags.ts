export const MAX_TAGS_PER_PLAYLIST = 10;
export const MAX_TAG_LENGTH = 24;

export function normalizePlaylistTag(tag: string) {
	return tag.trim().toLowerCase().replace(/\s+/g, " ");
}

export function canRoutePlaylist(description: string | undefined, tags: string[]) {
	const trimmed = (description ?? "").trim();
	return tags.length > 0 || (trimmed !== "" && trimmed !== "null");
}

export function normalizePlaylistTags(tags: string[]) {
	const unique = new Set(
		tags.map(normalizePlaylistTag).filter((tag) => tag.length > 0),
	);
	return [...unique].slice(0, MAX_TAGS_PER_PLAYLIST);
}
