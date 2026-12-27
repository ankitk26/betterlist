// This oracle owns `getMostFrequentGenre`'s promise for a list of genres: the
// answer names the list's most frequent genre, checked on the string the call
// returns. It owns `src/lib/get-most-frequent-genre.ts#getMostFrequentGenre`.
//
// getMostFrequentGenre(["rock", "jazz", "jazz"]) // → "jazz"
// getMostFrequentGenre(["rock", "jazz", "jazz", "rock"]) // → "jazz": ties go to the first genre to reach the top count
// getMostFrequentGenre(["constructor", "constructor", "constructor", "rock"]) // → "constructor": every name counts
// getMostFrequentGenre([]) // → ""
//
// The counter is one map over the whole list, so a name that is also an
// inherited `Object.prototype` property ("constructor", "toString",
// "__proto__") is easy to leave out of the count — the stats card's
// "Top Genre" then names a genre the counts do not support, or nothing.
//
// The laws:
// - For every non-empty list, the answer is a genre whose occurrence count is
//   maximal, whatever its name.
// - For every list, among genres tied at the top count, the answer is the one
//   that first reaches that count.
// - For the empty list, the answer is "".
// - For every list, the answer is "" or one of the genres in it.
// - For every list, two calls answer the same.
// Edges where this is easy to get wrong: the inherited names above; a tie
// against the empty string; a winner that appears once.
//
// How the oracle knows: the model counts occurrences with a Map, takes the
// top count, and answers the first genre whose running count reaches it —
// the laws in one pure function. The driver calls the real function and
// records the answer at the `result` checkpoint, plus which declared states
// the list enters; a production error is recorded too, and a throw answers
// nothing, so a check that requires an answer rejects it. Constructed and
// fixed histories reach each state. The framework's determinism runs check
// the last law.
//
// Limits: the grammar's random names are short strings; the fixed and
// constructed histories carry the inherited names, the empty string, and
// ties. Nothing here checks how the stats card renders the answer.
import fc from "fast-check";
import { differs, oracleProperty, pass, violation } from "@tanstack/oracles";
import { getMostFrequentGenre } from "~/lib/get-most-frequent-genre";

// --- the grammar -----------------------------------------------------------

// Every inherited `Object.prototype` name, so the grammar can generate the
// names a plain-object counter loses.
const shadowNames = [
	...new Set([...Object.getOwnPropertyNames(Object.prototype), "__proto__"]),
];
const commonGenres = ["rock", "jazz", "pop", "soul", "r&b", "indie rock"];

const genreName = fc.oneof(
	fc.constantFrom(...shadowNames),
	fc.constantFrom(...commonGenres),
	fc.string({ maxLength: 16 }),
);
const listArb = fc.array(genreName, { maxLength: 12 });

// --- the model, without production -----------------------------------------

// Counts each genre once per occurrence: a Map, so every name counts,
// whatever it is (the counting comment in get-most-frequent-genre.ts).
const countOccurrences = (list: readonly string[]): Map<string, number> => {
	const counts = new Map<string, number>();
	for (const genre of list) {
		counts.set(genre, (counts.get(genre) ?? 0) + 1);
	}
	return counts;
};

// The expected answer, computed the simple way: the top count, then the
// first genre whose running count reaches it (the tie decision), "" for the
// empty list (the empty-list decision).
const modelAnswer = (list: readonly string[]): string => {
	const counts = countOccurrences(list);
	if (counts.size === 0) {
		return "";
	}
	const top = Math.max(...counts.values());
	const running = new Map<string, number>();
	for (const genre of list) {
		const count = (running.get(genre) ?? 0) + 1;
		running.set(genre, count);
		if (count === top) {
			return genre;
		}
	}
	return "";
};

// --- the driver -------------------------------------------------------------

// The states a list enters, computed from the list alone: empty, a shadow
// name alone at the top count, or a tie at the top.
const statesOf = (list: readonly string[]): string[] => {
	if (list.length === 0) {
		return ["empty list"];
	}
	const counts = countOccurrences(list);
	const top = Math.max(...counts.values());
	const argmax = [...counts.entries()].flatMap(([genre, count]) =>
		count === top ? [genre] : [],
	);
	if (argmax.length === 1) {
		return shadowNames.includes(argmax[0]) ? ["shadow name dominates"] : [];
	}
	return ["tie at top"];
};

// Calls the real function, records the answer, and reports which of the
// property's declared states the list enters.
const driverFor =
	(states: readonly string[]) =>
	(
		list: readonly string[],
		observe: (checkpoint: string, value: unknown) => void,
	): void => {
		// A production error is an observation too: a throw answers nothing,
		// so a check that requires an answer rejects it.
		try {
			observe("result", getMostFrequentGenre([...list]));
		} catch (error) {
			observe("result-error", {
				name: error instanceof Error ? error.name : String(error),
				message: error instanceof Error ? error.message : String(error),
			});
		}
		for (const state of statesOf(list)) {
			if (states.includes(state)) {
				observe("reach", state);
			}
		}
	};

// Reads the answer out of a recorded trace.
const resultOf = (
	observations: ReadonlyArray<{ checkpoint: string; value: unknown }>,
) =>
	observations.find((observation) => observation.checkpoint === "result")
		?.value;

// Replaces the answer with a wrong one, for the calibrations.
const corruptResult =
	(value: unknown) =>
	(trace: ReadonlyArray<{ checkpoint: string; value: unknown }>) =>
		trace.map((observation) =>
			observation.checkpoint === "result"
				? { checkpoint: "result", value }
				: observation,
		);

const owns = ["src/lib/get-most-frequent-genre.ts#getMostFrequentGenre"];

// --- law: the answer is a maximal-count genre, whatever its name ------------

oracleProperty({
	id: "getMostFrequentGenre top count wins",
	law: {
		statement:
			"For every non-empty list, the answer is a genre whose occurrence count is maximal, whatever its name.",
		authority:
			'The counting comment: "update maxCounter and mostFrequentGenre if higher count is found" (src/lib/get-most-frequent-genre.ts).',
		limits:
			"Decides membership in the top-count genres, not which of them answers; the tie law decides that.",
	},
	histories: {
		arbitrary: listArb,
		states: ["shadow name dominates"],
		runs: 100,
		fixedSeeds: [1],
		constructed: [
			{
				name: "shadow name dominates",
				enters: ["shadow name dominates"],
				build: (generated) => [
					"constructor",
					"constructor",
					"constructor",
					generated[0] === "constructor" ? "rock" : (generated[0] ?? "rock"),
				],
			},
		],
		fixed: [
			{
				name: "constructor dominates",
				history: ["constructor", "constructor", "constructor", "rock"],
				enters: ["shadow name dominates"],
			},
		],
	},
	model: (list) => {
		const counts = countOccurrences(list);
		return counts.size === 0 ? 0 : Math.max(...counts.values());
	},
	driver: driverFor(["shadow name dominates"]),
	check: (list, observations, expected) => {
		const counts = countOccurrences(list);
		const answer = resultOf(observations);
		const answerCount =
			typeof answer === "string" ? (counts.get(answer) ?? 0) : 0;
		return differs("result", "top count wins", answerCount, expected) ?? pass;
	},
	calibrations: [
		{
			name: "always answers empty",
			law: "top count wins",
			history: { fixed: "constructor dominates" },
			corrupt: corruptResult(""),
		},
	],
	owns,
});

// --- law: ties go to the first genre to reach the top count -----------------

oracleProperty({
	id: "getMostFrequentGenre tie rule",
	law: {
		statement:
			"For every list, among genres tied at the top count, the answer is the one that first reaches that count.",
		authority:
			"Decision by Ankit (GitHub ankitk26), 2026-12-27: ties go to the first genre to reach the top count.",
		limits:
			"Decides the order of arrival only; the counting itself is the top-count law's business.",
	},
	histories: {
		arbitrary: listArb,
		states: ["tie at top"],
		runs: 100,
		fixedSeeds: [1],
		constructed: [
			{
				name: "tie at top",
				enters: ["tie at top"],
				build: (generated) => {
					const first = generated[0] ?? "rock";
					const fallback = first === "jazz" ? "pop" : "jazz";
					const second =
						generated[1] !== undefined && generated[1] !== first
							? generated[1]
							: fallback;
					return [first, second, second, first];
				},
			},
		],
		fixed: [
			{
				name: "rock jazz tie",
				history: ["rock", "jazz", "jazz", "rock"],
				enters: ["tie at top"],
			},
		],
	},
	model: (list) => modelAnswer(list),
	driver: driverFor(["tie at top"]),
	check: (list, observations, expected) => {
		const counts = countOccurrences(list);
		if (counts.size === 0) {
			return pass;
		}
		const top = Math.max(...counts.values());
		const tiedCount = [...counts.values()].filter(
			(count) => count === top,
		).length;
		if (tiedCount < 2) {
			return pass; // a unique winner is the top-count law's business
		}
		return (
			differs("result", "tie rule", resultOf(observations), expected) ?? pass
		);
	},
	calibrations: [
		{
			name: "answers the last genre",
			law: "tie rule",
			history: { fixed: "rock jazz tie" },
			corrupt: (trace, plan) => corruptResult(plan.at(-1) ?? "")(trace),
		},
	],
	owns,
});

// --- law: the empty list answers "" -----------------------------------------

oracleProperty({
	id: "getMostFrequentGenre empty list",
	law: {
		statement: 'For the empty list, the answer is "".',
		authority:
			'Decision by Ankit (GitHub ankitk26), 2026-12-27: an empty list answers "".',
		limits: "Decides the empty list only.",
	},
	histories: [[]],
	model: () => "",
	driver: driverFor(["empty list"]),
	check: (_list, observations, expected) =>
		differs("result", "empty list", resultOf(observations), expected) ?? pass,
	calibrations: [
		{
			name: "answers a genre",
			law: "empty list",
			history: { enumerated: 0 },
			corrupt: corruptResult("rock"),
		},
	],
	owns,
});

// --- law: the answer is "" or a genre from the list -------------------------

oracleProperty({
	id: "getMostFrequentGenre answer is real",
	law: {
		statement: 'For every list, the answer is "" or one of the genres in it.',
		authority:
			'Decision by Ankit (GitHub ankitk26), 2026-12-27: the answer is "" or a listed genre.',
		limits:
			"Decides membership only; which member answers is the other laws' business.",
	},
	histories: {
		arbitrary: listArb,
		runs: 100,
		fixedSeeds: [1],
		fixed: [
			{
				name: "only shadow names",
				history: ["__proto__", "__proto__", "__proto__"],
			},
		],
	},
	model: (list) => ["", ...list],
	driver: driverFor([]),
	check: (_list, observations, expected) => {
		const error = observations.find(
			(observation) => observation.checkpoint === "result-error",
		);
		if (error) {
			return violation(
				"result-error",
				"the call threw instead of answering",
				"answer is real",
				{ actual: error.value, expected: 'an answer of "" or a listed genre' },
			);
		}
		const answer = resultOf(observations);
		if (typeof answer === "string" && expected.includes(answer)) {
			return pass;
		}
		return violation(
			"result",
			'the answer is neither "" nor a genre in the list',
			"answer is real",
			{ actual: answer, expected },
		);
	},
	calibrations: [
		{
			name: "answers an unlisted genre",
			law: "answer is real",
			history: { fixed: "only shadow names" },
			corrupt: corruptResult("drum and bass"),
		},
	],
	owns,
});
