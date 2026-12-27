import { account } from "@schema";
import type { Session } from "better-auth";
import { eq } from "drizzle-orm";
import { Data, Effect } from "effect";
import { db } from "void/db";
import { env } from "void/env";

class AccountLookupError extends Data.TaggedError("AccountLookupError")<{
	cause: unknown;
}> {}

class TokenRefreshError extends Data.TaggedError("TokenRefreshError")<{
	cause: unknown;
}> {}

const getNewExpiryDate = (expiresIn: number) => {
	const currentTime = Date.now();
	const expiryTime = currentTime + expiresIn * 1000;
	return new Date(expiryTime).toISOString();
};

const lookupAccount = (userId: string) =>
	Effect.tryPromise({
		try: () =>
			db
				.select({
					accountId: account.accountId,
					accessToken: account.accessToken,
					accessTokenExpiresAt: account.accessTokenExpiresAt,
					refreshToken: account.refreshToken,
				})
				.from(account)
				.where(eq(account.userId, userId))
				.limit(1)
				.then((rows) => rows[0] ?? null),
		catch: (cause) => new AccountLookupError({ cause }),
	});

const refreshAccessToken = (refreshToken: string, userId: string) =>
	Effect.gen(function* () {
		const response = yield* Effect.tryPromise({
			try: async () => {
				const response = await fetch("https://accounts.spotify.com/api/token", {
					method: "POST",
					signal: AbortSignal.timeout(10_000),
					headers: {
						"content-type": "application/x-www-form-urlencoded",
						Authorization:
							"Basic " +
							Buffer.from(
								`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`,
							).toString("base64"),
					},
					body: new URLSearchParams({
						grant_type: "refresh_token",
						refresh_token: refreshToken,
					}),
				});

				if (!response.ok) {
					throw new Error(
						`Token refresh failed with status ${response.status}`,
					);
				}

				return (await response.json()) as {
					access_token: string;
					expires_in: number;
					refresh_token?: string;
				};
			},
			catch: (cause) => new TokenRefreshError({ cause }),
		});

		// Persist the new token; keep the old refresh token unless Spotify rotated it.
		yield* Effect.tryPromise({
			try: () =>
				db
					.update(account)
					.set({
						accessToken: response.access_token,
						accessTokenExpiresAt: getNewExpiryDate(response.expires_in),
						refreshToken: response.refresh_token ?? refreshToken,
					})
					.where(eq(account.userId, userId)),
			catch: (cause) => new TokenRefreshError({ cause }),
		});

		return response.access_token;
	});

export async function fetchUserAccount(
	session: Session,
): Promise<{ token: string | null; accountId: string | null }> {
	return Effect.runPromise(
		Effect.gen(function* () {
			const accountData = yield* lookupAccount(session.userId).pipe(
				Effect.catchTag("AccountLookupError", (error) => {
					console.error(error);
					return Effect.succeed(null);
				}),
			);

			if (!accountData) {
				return { token: null, accountId: null };
			}

			const tokenExpiry = accountData.accessTokenExpiresAt
				? new Date(accountData.accessTokenExpiresAt).getTime()
				: Date.now();

			if (Date.now() <= tokenExpiry) {
				return {
					token: accountData.accessToken,
					accountId: accountData.accountId,
				};
			}

			if (!accountData.refreshToken) {
				return { token: null, accountId: accountData.accountId };
			}

			return yield* refreshAccessToken(
				accountData.refreshToken,
				session.userId,
			).pipe(
				Effect.map((token) => ({
					token,
					accountId: accountData.accountId,
				})),
				Effect.catchTag("TokenRefreshError", (error) => {
					console.error(error);
					return Effect.succeed({
						token: null,
						accountId: accountData.accountId,
					});
				}),
			);
		}),
	);
}
