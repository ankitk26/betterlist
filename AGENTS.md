# AGENTS.md - Betterlist

- **IMPORTANT: Use `pnpm` for all commands, NOT npm or bun.**
- **NEVER run `pnpm run build` or `pnpm run deploy`. Never build the project.**
- Do not use useMemo or useCallback. This project uses React Compiler

## ui-sdk

- Before using ui-sdk, follow the ui-sdk skill if it's installed, and read `node_modules/@ui-sdk/react/docs/llms.txt`.
- To build a new ui-sdk component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading, and read `rendering.md` next to it.

## Available Scripts

- Check package.json

## Tools & Libraries

- **Runtime**: Node.js (package manager: pnpm)
- **Framework**: TanStack Start
- **Router**: TanStack Router (file-based)
- **Data**: TanStack Query
- **Build**: Vite + Void (`voidPlugin`)
- **Deploy**: Void (`void deploy --platform cloudflare`) — never `wrangler`
- **Auth**: Better Auth (Spotify OAuth)
- **Database**: `void/db` (Drizzle over D1), schema source in `db/schema.ts`
- **Styling**: Tailwind CSS v4
- **UI**: shadcn/ui on the ui-sdk base (@ui-sdk/react) — see the ui-sdk section above
- **Icons**: Phosphor Icons
- **State**: Zustand
- **Fetch**: better-fetch
- **Validation**: Zod
- **Format**: oxfmt
