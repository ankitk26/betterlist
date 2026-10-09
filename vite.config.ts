import { readFileSync } from "node:fs";
import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), "");

	// .dev.vars (Cloudflare's secret file) isn't covered by loadEnv
	try {
		const devVars = readFileSync(".dev.vars", "utf8");
		for (const line of devVars.split("\n")) {
			const match = line.match(/^([A-Z0-9_]+)\s*=\s*"?([^"#\r\n]*)"?/);
			if (match && !(match[1] in env)) env[match[1]] = match[2].trim();
		}
	} catch {
		// no .dev.vars file, that's fine
	}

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
		plugins: [
			...(mode === "development" ? [ngrokTunnel()] : []),
			tailwindcss(),
			cloudflare({ viteEnvironment: { name: "ssr" } }),
			tanstackStart(),
			viteReact(),
			babel({
				presets: [reactCompilerPreset()],
			}),
		],
		resolve: {
			tsconfigPaths: true,
		},
		server: {
			allowedHosts: mode === "development" ? true : undefined,
			port: 3000,
		},
	};
});
