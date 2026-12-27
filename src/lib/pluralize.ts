/**
 * Returns the noun for `count`: the singular for exactly 1, the plural
 * otherwise. Pass `plural` for irregular nouns ("person" → "people").
 *
 * ```ts
 * pluralNoun(1, "track") // "track"
 * pluralNoun(3, "track") // "tracks"
 * ```
 */
export function pluralNoun(
	count: number,
	singular: string,
	plural = `${singular}s`,
): string {
	return count === 1 ? singular : plural;
}

/**
 * `formatCount(3, "track")` → "3 tracks"; `formatCount(1, "track")` → "1 track".
 * The count is formatted with `toLocaleString`.
 */
export function formatCount(
	count: number,
	singular: string,
	plural = `${singular}s`,
): string {
	return `${count.toLocaleString()} ${pluralNoun(count, singular, plural)}`;
}
