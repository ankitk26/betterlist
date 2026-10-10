import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: {
				refetchOnWindowFocus: false,
				// do not refetch after 5 minutes from the initial query
				staleTime: 1000 * 60 * 5,
			},
		},
	});

	const router = createRouter({
		routeTree,
		scrollRestoration: true,
		scrollToTopSelectors: [
			'[data-main-content] [data-slot="scroll-area-viewport"]',
		],
		scrollRestorationBehavior: "instant",
		context: { queryClient, session: null },
		defaultPreload: "intent",
		defaultNotFoundComponent: () => <p>Not found</p>,
	});

	setupRouterSsrQueryIntegration({ router, queryClient });

	return router;
}

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
