import { useHotkey } from "@tanstack/react-hotkeys";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useTheme } from "better-themes";
import Header from "~/components/header";
import MobileSearch from "~/components/mobile-search";
import MobileSidebar from "~/components/mobile-sidebar";
import Sidebar from "~/components/sidebar";
import { ScrollArea } from "~/components/ui/scroll-area";

export const Route = createFileRoute("/_protected")({
	beforeLoad: ({ context }) => {
		const session = context.session;

		if (!session) {
			throw redirect({ to: "/login" });
		}

		return { session };
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { setTheme, theme } = useTheme();

	const toggleTheme = () => {
		if (theme === "dark") {
			setTheme("light");
		} else {
			setTheme("dark");
		}
	};

	useHotkey("D", () => {
		toggleTheme();
	});

	return (
		<div className="flex h-full flex-col">
			<Header />
			<div className="mb-2 grid flex-1 grid-cols-10 gap-4 overflow-hidden p-4 pt-0 max-md:grid-cols-1 max-md:gap-2 max-md:px-2 max-md:pb-2">
				<Sidebar />
				<div
					className="col-span-8 flex flex-col border bg-card text-card-foreground max-md:col-span-full max-md:border-0 max-md:bg-transparent"
					data-main-content
				>
					<ScrollArea
						className="h-[calc(100dvh-6rem)] max-md:h-[calc(100dvh-5rem)]"
						viewportClassName="focus-visible:ring-0 focus-visible:outline-none"
					>
						<main className="mx-8 my-8 max-md:mx-2 max-md:my-4">
							<Outlet />
						</main>
					</ScrollArea>
				</div>
			</div>
			<MobileSidebar />
			<MobileSearch />
		</div>
	);
}
