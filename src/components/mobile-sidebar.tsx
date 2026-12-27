import { XIcon } from "@phosphor-icons/react/dist/ssr";
import type { MouseEvent } from "react";
import { useSelector } from "~/stores/react";
import { sidebarStore } from "~/stores/sidebar-store";
import { SidebarContent } from "./sidebar";
import { Button } from "./ui/button";

// Navigating away from within the drawer should always close it.
const isElementWithClosest = (
	target: EventTarget | null,
): target is HTMLElement =>
	typeof target === "object" && target !== null && "closest" in target;

const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
	if (isElementWithClosest(event.target) && event.target.closest("a")) {
		sidebarStore.actions.setMobileOpen(false);
	}
};

/**
 * Mobile-only slide-in drawer that reuses `SidebarContent`.
 * The desktop rail (`sidebar.tsx`) stays in the layout grid; this one is
 * toggled from the header's hamburger button and hidden from `md` up.
 * Page scroll is locked by CSS while mounted (`html:has([data-mobile-layer])`).
 */
export default function MobileSidebar() {
	const isOpen = useSelector(sidebarStore, (store) => store.mobileOpen);

	if (!isOpen) {
		return null;
	}

	return (
		<div className="lg:hidden" data-mobile-layer="">
			<div
				aria-hidden
				className="fixed inset-0 z-50 animate-in bg-black/50 duration-200 fade-in-0"
				onClick={() => sidebarStore.actions.setMobileOpen(false)}
			/>
			<div
				className="fixed top-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] animate-in flex-col border-r border-border bg-card px-2 text-card-foreground duration-200 fade-in-0 slide-in-from-left"
				onClick={handlePanelClick}
				role="dialog"
				aria-label="Library"
			>
				<div className="flex items-center justify-end p-2">
					<Button
						aria-label="Close library"
						onClick={() => sidebarStore.actions.setMobileOpen(false)}
						size="icon-sm"
						variant="ghost"
					>
						<XIcon />
					</Button>
				</div>
				<SidebarContent />
			</div>
		</div>
	);
}
