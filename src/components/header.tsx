import {
	CaretLeftIcon,
	ListIcon,
	MagnifyingGlassIcon,
} from "@phosphor-icons/react/dist/ssr";
import {
	Link,
	useCanGoBack,
	useNavigate,
	useRouter,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { sidebarStore } from "~/stores/sidebar-store";
import HeaderAvatar from "./header-avatar";
import SearchInput from "./search-input";
import { Button } from "./ui/button";

export default function Header() {
	const canGoBack = useCanGoBack();
	const router = useRouter();
	const navigate = useNavigate();
	// canGoBack differs between server and client, so the button only renders
	// after hydration — otherwise React re-renders the whole tree on mount.
	const [isHydrated, setIsHydrated] = useState(false);
	useEffect(() => {
		setIsHydrated(true);
	}, []);
	const showBack = isHydrated && canGoBack;

	return (
		<header className="sticky top-0 z-50 mx-4 flex items-center justify-between p-2 max-lg:mx-2 max-lg:px-1">
			<div className="flex min-w-0 items-center gap-2">
				<Button
					aria-label="Open library"
					className="lg:hidden"
					onClick={() => sidebarStore.actions.setMobileOpen(true)}
					size="icon-sm"
					variant="ghost"
				>
					<ListIcon />
				</Button>

				<Link to="/">
					<h1 className="max-lg:text-lg">betterlist</h1>
				</Link>
			</div>

			{/* Desktop: inline search next to the wordmark. Mobile: hidden,
			    search lives behind the icon button on the right instead. */}
			<div className="flex w-1/2 items-center gap-2 max-lg:hidden">
				{showBack && (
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

			<div className="flex items-center gap-3 max-lg:gap-1">
				<Button
					aria-label="Search"
					className="lg:hidden"
					onClick={() => navigate({ to: "/search" })}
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
