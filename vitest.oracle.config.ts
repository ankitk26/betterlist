import { fileURLToPath } from "node:url";
import { defineConfig } from "vite-plus/test/config";

// Only the oracle files: the repository's own suite runs under `vp test`,
// whose bundled Vitest cannot share module identity with the Vitest that
// `@tanstack/oracles` needs.
export default defineConfig({
	test: {
		include: ["tests/**/*.oracle.ts"],
	},
	resolve: {
		alias: {
			"~": fileURLToPath(new URL("./src", import.meta.url)),
		},
	},
});
