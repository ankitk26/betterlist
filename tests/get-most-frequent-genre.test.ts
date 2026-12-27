/**
 * Proofs for the issues claimed against `getMostFrequentGenre`.
 *
 * The "shadowing" tests state the behavior the code's own comment promises
 * ("set counter to 1 if genre is found for the first time") and FAIL on
 * today's code — that red run is the proof. The last two tests document
 * current behavior that nothing has decided yet.
 */
import { describe, expect, it } from "vite-plus/test";
import { getMostFrequentGenre } from "~/lib/get-most-frequent-genre";

// Every inherited Object.prototype property name. A genre with one of these
// names must still be counted like any other.
const shadowingNames = [
	...new Set([...Object.getOwnPropertyNames(Object.prototype), "__proto__"]),
];

describe("getMostFrequentGenre", () => {
	it("counts a genre named like an inherited property like any other", () => {
		// FAILS today: answers "rock" instead of "constructor".
		expect(
			getMostFrequentGenre([
				"constructor",
				"constructor",
				"constructor",
				"rock",
			]),
		).toBe("constructor");
	});

	it("lets every shadowing name win when it is the most frequent", () => {
		// FAILS today: all 13 names are invisible to the counter.
		for (const name of shadowingNames) {
			const actual = getMostFrequentGenre([name, name, name, "rock"]);
			expect(actual, `genre "${name}" is never counted`).toBe(name);
		}
	});

	it("answers the genre itself when the list has only shadowing genres", () => {
		// FAILS today: answers "".
		expect(getMostFrequentGenre(["__proto__", "__proto__", "__proto__"])).toBe(
			"__proto__",
		);
	});

	it("answers the most frequent genre in ordinary cases", () => {
		expect(getMostFrequentGenre(["rock", "jazz", "jazz"])).toBe("jazz");
		expect(getMostFrequentGenre(["rock"])).toBe("rock");
		expect(getMostFrequentGenre(["rock", "rock", "rock"])).toBe("rock");
		expect(getMostFrequentGenre(["rock", "jazz", "jazz", "rock", "rock"])).toBe(
			"rock",
		);
	});

	it("answers empty for an empty list (documents current, undecided behavior)", () => {
		expect(getMostFrequentGenre([])).toBe("");
	});

	it("breaks ties by first to reach the top count (documents current, undecided behavior)", () => {
		// Both hold today. Which one is desired is an open design question.
		expect(getMostFrequentGenre(["rock", "jazz", "jazz", "rock"])).toBe("jazz");
		expect(getMostFrequentGenre(["jazz", "rock", "rock", "jazz"])).toBe("rock");
	});
});
