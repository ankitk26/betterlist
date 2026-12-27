export const getMostFrequentGenre = (genres: string[]) => {
	// A Map counts every genre, whatever its name. A plain object inherits
	// Object.prototype names ("constructor", "toString", ...), which were
	// silently skipped by the count.
	const counts = new Map<string, number>();
	for (const genre of genres) {
		counts.set(genre, (counts.get(genre) ?? 0) + 1);
	}

	const top = Math.max(...counts.values());

	// Among genres tied at the top count, the first to reach it wins.
	const running = new Map<string, number>();
	for (const genre of genres) {
		const count = (running.get(genre) ?? 0) + 1;
		running.set(genre, count);
		if (count === top) {
			return genre;
		}
	}
	return "";
};
