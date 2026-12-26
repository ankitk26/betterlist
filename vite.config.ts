// vp migrate: merged .oxlintrc.json (01b2b8d7a528a29f20c1e5ffe9103c87).
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import { lazyPlugins } from "vite-plus";
import { voidPlugin } from "void";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");

	/**
	 * Starts an ngrok tunnel to the dev server and prints the public URL.
	 * Only active when NGROK_AUTHTOKEN is set in the environment.
	 */
	function ngrokTunnel() {
		let listener: import("@ngrok/ngrok").Listener | null = null;
		return {
			name: "ngrok-tunnel",
			apply: "serve" as const,
			async configureServer() {
				const authtoken = env.NGROK_AUTHTOKEN || process.env.NGROK_AUTHTOKEN;
				if (!authtoken) return;
				// Lazy-import so the SDK is never even loaded in prod builds
				try {
					const ngrok = await import("@ngrok/ngrok");
					listener = await ngrok.connect({ addr: 3000, authtoken });
					console.log(`\n  🌐 ngrok: ${listener.url()}`);
				} catch (err) {
					console.warn(
						"\n  ⚠ ngrok tunnel failed (dev server unaffected):",
						err instanceof Error ? err.message : err,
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
			ignorePatterns: ["src/routeTree.gen.ts"],
			options: {
				typeAware: true,
				typeCheck: true,
			},
			rules: {
				"vite-plus/prefer-vite-plus-imports": "error",
				"vite-plus/vitest-matcher-types": "error",
			},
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
			viteReact(),
			babel({
				presets: [reactCompilerPreset()],
			}),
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
