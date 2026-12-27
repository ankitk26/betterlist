import { useSelector } from "~/stores/react";
import { sidebarStore } from "~/stores/sidebar-store";
import type { SidebarLibrary } from "~/stores/sidebar-store";
import { Button } from "./ui/button";

export default function LibraryTabs({ type }: { type: SidebarLibrary }) {
	const library = useSelector(sidebarStore, (store) => store.library);

	return (
		<Button
			className="px-3"
			onClick={() => sidebarStore.actions.setLibrary(type)}
			variant={type === library ? "secondary" : "outline"}
		>
			{type[0].toUpperCase().concat(type.slice(1))}
		</Button>
	);
}
