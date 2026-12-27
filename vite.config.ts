// vp migrate: merged .oxlintrc.json (01b2b8d7a528a29f20c1e5ffe9103c87).
import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import type { Listener } from "@ngrok/ngrok";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { lazyPlugins } from "vite-plus";
import { voidPlugin } from "void";

export default defineConfig(({ mode }) => {
	// "." resolves against the CWD, same as process.cwd() did.
	const env = loadEnv(mode, ".", "");

	/**
	 * Starts an ngrok tunnel to the dev server and prints the public URL.
	 * Only active when NGROK_AUTHTOKEN is set in the environment.
	 */
	function ngrokTunnel() {
		let listener: Listener | null = null;
		return {
			name: "ngrok-tunnel",
			apply: "serve" as const,
			async configureServer() {
				// loadEnv("") merges process.env, so NGROK_AUTHTOKEN is included.
				const authtoken = env.NGROK_AUTHTOKEN;
				if (!authtoken) {
					return;
				}
				// Lazy-import so the SDK is never even loaded in prod builds
				try {
					const ngrok = await import("@ngrok/ngrok");
					listener = await ngrok.connect({ addr: 3000, authtoken });
					console.log(`\n  🌐 ngrok: ${listener.url()}`);
				} catch (error) {
					console.warn(
						"\n  ⚠ ngrok tunnel failed (dev server unaffected):",
						error instanceof Error ? error.message : error,
					);
					listener = null;
				}
			},
			async closeBundle() {
				await listener?.close();
			},
		};
	}

	return {
		fmt: {
			ignorePatterns: ["pnpm-lock.yaml", "src/routeTree.gen.ts"],
			useTabs: true,
			tabWidth: 2,
			printWidth: 80,
			sortImports: {
				newlinesBetween: false,
			},
			sortTailwindcss: {
				stylesheet: "./src/app.css",
				functions: ["clsx", "cn", "cva"],
			},
		},
		lint: {
			extends: [cloudflare],
			env: cloudflare.env,
			ignorePatterns: [...cloudflare.ignorePatterns, "src/routeTree.gen.ts"],
			options: {
				typeAware: true,
				typeCheck: true,
			},
			rules: {
				"vite-plus/prefer-vite-plus-imports": "error",
				"vite-plus/vitest-matcher-types": "error",

				// Rules kept off after evaluating them against the project:
				// The codebase consistently uses `T[]` / `readonly T[]` array
				// syntax; converting ~40 annotations to `Array<T>` is churn with
				// no benefit for this project.
				"typescript/array-type": "off",
			},
			overrides: [
				{
					// TanStack Router's `throw redirect(...)` in route beforeLoad is
					// intentional control flow, not an error.
					files: ["src/routes/**"],
					rules: {
						"typescript/only-throw-error": "off",
					},
				},
				{
					// shadcn/ui generated components use `import * as React` by
					// convention; keep them close to upstream output.
					files: ["src/components/ui/**"],
					rules: {
						"import/no-namespace": "off",
					},
				},
			],
			jsPlugins: [
				{
					name: "vite-plus",
					specifier: "vite-plus/oxlint-plugin",
				},
			],
		},
		plugins: lazyPlugins(() => [
			...(mode === "development" ? [ngrokTunnel()] : []),
			tailwindcss(),
			voidPlugin(),
			tanstackStart(),
			viteReact({ compiler: true }),
		]),
		resolve: {
			tsconfigPaths: true,
		},
		server: {
			allowedHosts: mode === "development" ? true : undefined,
			port: 3000,
		},
	};
});
