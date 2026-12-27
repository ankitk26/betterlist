import { Data, Effect, Schedule } from "effect";
import { SPOTIFY_API_BASE_URL } from "~/static/constants";

/** The request failed at the HTTP/transport level (bad status or network). */
export class SpotifyHttpError extends Data.TaggedError("SpotifyHttpError")<{
	status: number;
	statusText: string;
}> {}

export class SpotifyNetworkError extends Data.TaggedError(
	"SpotifyNetworkError",
)<{
	cause: unknown;
}> {}

export type SpotifyError = SpotifyHttpError | SpotifyNetworkError;

const REQUEST_TIMEOUT = "15 seconds";

/** 429 rate limits and 5xx outages are worth retrying; 4xx client errors are not. */
const isTransient = (error: SpotifyError): boolean =>
	error._tag === "SpotifyNetworkError" ||
	error.status === 429 ||
	error.status >= 500;

type SendOptions = {
	method?: "GET" | "POST" | "PUT" | "DELETE";
	body?: unknown;
};

const requestJson = <T>(
	token: string,
	endpoint: string,
	options: SendOptions = {},
): Effect.Effect<T | undefined, SpotifyError> =>
	Effect.tryPromise({
		try: async (signal) => {
			const hasBody = options.body !== undefined;
			const response = await fetch(`${SPOTIFY_API_BASE_URL}${endpoint}`, {
				method: options.method ?? "GET",
				signal,
				headers: {
					Authorization: `Bearer ${token}`,
					...(hasBody ? { "content-type": "application/json" } : null),
				},
				body: hasBody ? JSON.stringify(options.body) : undefined,
			});

			if (!response.ok) {
				throw new SpotifyHttpError({
					status: response.status,
					statusText: response.statusText,
				});
			}

			const contentType = response.headers.get("content-type") ?? "";
			if (
				response.status === 204 ||
				!contentType.includes("application/json")
			) {
				return undefined;
			}

			return (await response.json()) as T;
		},
		catch: (error) =>
			error instanceof SpotifyHttpError
				? error
				: new SpotifyNetworkError({ cause: error }),
	}).pipe(
		Effect.timeout(REQUEST_TIMEOUT),
		Effect.catchTag("TimeoutError", (timeout) =>
			Effect.fail(new SpotifyNetworkError({ cause: timeout })),
		),
		Effect.retry({
			times: 2,
			while: isTransient,
			schedule: Schedule.spaced("1 second"),
		}),
	);

/**
 * Performs an authenticated request against the Spotify Web API, retrying
 * transient failures. Returns `fallback` (and logs) instead of throwing,
 * matching the behaviour of the read-only server functions.
 */
export const spotifyRequestOr = <T>(
	token: string,
	endpoint: string,
	options: SendOptions,
	fallback: T,
): Promise<T> =>
	Effect.runPromise(
		Effect.map(
			requestJson<T>(token, endpoint, {
				method: options.method,
				body: options.body,
			}),
			(result) => result ?? fallback,
		),
	).catch((error: unknown) => {
		console.error("[spotify]", endpoint, error);
		return fallback;
	});

/**
 * Performs an authenticated GET against the Spotify Web API, retrying
 * transient failures. Returns `fallback` (and logs) instead of throwing,
 * matching the behaviour of the read-only server functions.
 */
export const spotifyGetOr = <T>(
	token: string,
	endpoint: string,
	fallback: T,
): Promise<T> => spotifyRequestOr<T>(token, endpoint, {}, fallback);

/**
 * Performs an authenticated write against the Spotify Web API, retrying
 * transient failures. Throws `errorMessage` on failure so mutation server
 * functions surface the same user-facing errors as before.
 */
export const spotifySend = (
	token: string,
	endpoint: string,
	options: SendOptions & { errorMessage?: string } = {},
): Promise<void> =>
	Effect.runPromise(
		Effect.asVoid(
			requestJson<unknown>(token, endpoint, {
				method: options.method,
				body: options.body,
			}),
		),
	).catch((error: unknown) => {
		console.error("[spotify]", endpoint, error);
		throw new Error(options.errorMessage ?? "Something went wrong");
	});
