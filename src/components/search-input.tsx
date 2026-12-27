import { useNavigate } from "@tanstack/react-router";
import { globalStore } from "~/stores/global-store";
import { useSelector } from "~/stores/react";
import { Input } from "./ui/input";

export default function SearchInput() {
	const navigate = useNavigate();
	const searchInput = useSelector(globalStore, (store) => store.searchInput);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (searchInput !== "") {
			void navigate({ to: "/search/$query", params: { query: searchInput } });
		}
	};

	return (
		<form
			className="flex flex-1 items-center justify-between gap-3 px-3 py-1.5"
			onSubmit={handleSubmit}
		>
			<Input
				className="w-full grow border-border dark:border-none"
				onChange={(e) => globalStore.actions.setSearchInput(e.target.value)}
				placeholder="Artists, Songs, Playlists"
				spellCheck={false}
				value={searchInput}
			/>
		</form>
	);
}
