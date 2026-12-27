import { useSelector } from "~/stores/react";
import { type SidebarLibrary, sidebarStore } from "~/stores/sidebar-store";
import { Button } from "./ui/button";

export default function LibraryBadge({ type }: { type: SidebarLibrary }) {
	const library = useSelector(sidebarStore, (store) => store.library);

	return (
		<Button
			className="px-3"
			onClick={() => sidebarStore.actions.setLibrary(type)}
			variant={type === library ? "secondary" : "outline"}
		>
			{type[0].toUpperCase().concat(type.substring(1))}
		</Button>
	);
}
