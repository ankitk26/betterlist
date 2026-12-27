import { getRequest } from "@tanstack/react-start/server";
import { auth } from "~/lib/auth";
import { fetchUserAccount } from "./get-user-account";

export type SpotifyContext = {
	/** Spotify user id (the `user.id` of the Better Auth user). */
	userId: string;
	/** Spotify access token. Server-side only, never serialized to the client. */
	token: string;
	/** Spotify account id. */
	accountId: string;
	/** Display fields for the client-facing session. */
	user: {
		id: string;
		name: string;
		email: string;
		image: string | null;
	};
	/** Session expiry, for the client-facing session. */
	expiresAt: Date;
};

/**
 * Server-side only helper for other server functions. Resolves the caller's
 * session and Spotify token from the request, refreshing the token when it
 * has expired. Returns null when there is no session or no usable token.
 *
 * Lives in a `.server.ts` module so it can never be bundled for the client.
 */
export async function getSpotifyContext(): Promise<SpotifyContext | null> {
	const request = getRequest();
	if (!request) {
		return null;
	}

	try {
		const session = await auth.api.getSession({ headers: request.headers });
		if (!session) {
			return null;
		}

		const { token, accountId } = await fetchUserAccount(session.session);
		if (!token || !accountId) {
			return null;
		}

		return {
			userId: session.user.id,
			token,
			accountId,
			user: {
				id: session.user.id,
				name: session.user.name,
				email: session.user.email,
				image: session.user.image ?? null,
			},
			expiresAt: session.session.expiresAt,
		};
	} catch (error) {
		console.error(
			`[${new Date().toISOString()}] [error fetching spotify context]`,
		);
		console.error(error);
		return null;
	}
}
