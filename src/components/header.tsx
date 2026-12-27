import {
	CaretLeftIcon,
	ListIcon,
	MagnifyingGlassIcon,
} from "@phosphor-icons/react/dist/ssr";
import { Link, useCanGoBack, useRouter } from "@tanstack/react-router";
import { globalStore } from "~/stores/global-store";
import { sidebarStore } from "~/stores/sidebar-store";
import HeaderAvatar from "./header-avatar";
import SearchInput from "./search-input";
import { Button } from "./ui/button";

export default function Header() {
	const canGoBack = useCanGoBack();
	const router = useRouter();

	return (
		<header className="sticky top-0 z-50 mx-4 flex items-center justify-between p-2 max-md:mx-2 max-md:px-1">
			<div className="flex min-w-0 items-center gap-2">
				<Button
					aria-label="Open library"
					className="md:hidden"
					onClick={() => sidebarStore.actions.setMobileOpen(true)}
					size="icon-sm"
					variant="ghost"
				>
					<ListIcon />
				</Button>

				<Link to="/">
					<h1 className="max-md:text-lg">betterlist</h1>
				</Link>
			</div>

			{/* Desktop: inline search next to the wordmark. Mobile: hidden,
			    search lives behind the icon button on the right instead. */}
			<div className="flex w-1/2 items-center gap-2 max-md:hidden">
				{canGoBack && (
					<Button
						variant="secondary"
						size="sm"
						onClick={() => {
							router.history.back();
						}}
					>
						<CaretLeftIcon />
						Back
					</Button>
				)}
				<SearchInput />
			</div>

			<div className="flex items-center gap-3 max-md:gap-1">
				<Button
					aria-label="Search"
					className="md:hidden"
					onClick={() => globalStore.actions.setSearchOpen(true)}
					size="icon-sm"
					variant="ghost"
				>
					<MagnifyingGlassIcon />
				</Button>
				<HeaderAvatar />
			</div>
		</header>
	);
}
