import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Input } from "./ui/input";

export default function SearchInput() {
	const navigate = useNavigate();
	const [searchInput, setSearchInput] = useState("");

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		e.stopPropagation();
		if (searchInput !== "") {
			void navigate({ to: "/search", search: { q: searchInput } });
		}
	};

	return (
		<form
			className="flex flex-1 items-center justify-between gap-3 px-3 py-1.5"
			onSubmit={handleSubmit}
		>
			<Input
				className="w-full grow border-border dark:border-none"
				onChange={(e) => setSearchInput(e.target.value)}
				placeholder="Artists, Songs, Playlists"
				spellCheck={false}
				value={searchInput}
			/>
		</form>
	);
}
