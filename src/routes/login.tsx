import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import PendingButton from "~/components/pending-button";
import { authClient } from "~/lib/auth-client";

export const Route = createFileRoute("/login")({
	component: RouteComponent,
});

function RouteComponent() {
	const [isLoading, setIsLoading] = useState(false);

	return (
		<div className="flex h-dvh flex-col items-center justify-center gap-6">
			<div className="flex flex-col items-center gap-2">
				<h1 className="text-3xl font-medium">betterlist</h1>
				<p className="text-muted-foreground">
					Manage Spotify playlists effortlessly
				</p>
			</div>
			<PendingButton
				className="w-50"
				onClick={async () => {
					setIsLoading(true);
					await authClient.signIn.social({ provider: "spotify" });
				}}
				isPending={isLoading}
				size="lg"
			>
				Login
			</PendingButton>
		</div>
	);
}
