# betterlist

A Spotify playlist manager — clean up playlists, explore your library, and see your listening stats.

Live at **https://betterlist.antr.workers.dev**

## Features

- **Playlists** — create, rename, edit; add, remove, and bulk-delete tracks; remove duplicates
- **Library** — browse saved albums, artists, and liked songs; search everything; view artist discographies
- **Insights** — listening stats (short/medium/long-term), recently played, top artists

## Tech Stack

| Layer    | Tools                                                                                |
| -------- | ------------------------------------------------------------------------------------ |
| Frontend | TanStack Start / Router / Query, React 19, Tailwind CSS v4, shadcn/ui, Zustand       |
| Backend  | Better Auth (Spotify OAuth), Drizzle ORM, Cloudflare D1, Spotify Web API             |
| Infra    | [Void](https://void.cloud) — build, database, and deploy (Cloudflare Workers target) |

## Getting Started

**Prerequisites:** Node.js LTS, [pnpm](https://pnpm.io/), a Cloudflare account, and a Spotify Developer app.

```bash
git clone https://github.com/ankitk26/betterlist.git
cd betterlist
pnpm install
pnpm exec void connect --platform cloudflare
```

Create `.env` in the project root (names are declared in [env.ts](env.ts)):

```env
BETTER_AUTH_SECRET=your_random_secret_key
BETTER_AUTH_URL=<your_dev_url>
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
NGROK_AUTHTOKEN=your_ngrok_authtoken   # optional, for tunnel-based dev
```

Create the database schema and start the dev server:

```bash
pnpm exec void db push
pnpm run dev
```

Spotify OAuth needs an HTTPS callback, so local dev runs behind a tunnel:

```bash
ngrok http 3000
```

Then in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard), add the redirect URI for your app:

```
https://<your_tunnel_url>/api/auth/callback/spotify
```

Production secrets are set with `pnpm exec void secret put <NAME>` — not committed to `.env`.

## Deployment

Deploys are automated: every push to `main` runs [void-deploy.yml](.github/workflows/void-deploy.yml), which checks formatting, lint, and types (`vp check`), then deploys to Cloudflare via Void. The workflow needs a scoped `CLOUDFLARE_API_TOKEN` repository secret (Workers Scripts + D1 edit, account-scoped).

There is nothing to deploy manually. If a schema change is needed: `void db generate`, review the migration in `db/migrations/`, commit it, and push — CI applies it to the remote database on deploy.

## Scripts

| Command            | Description                          |
| ------------------ | ------------------------------------ |
| `pnpm run dev`     | Start the development server         |
| `pnpm run build`   | Build for production                 |
| `pnpm run preview` | Preview the production build locally |
| `pnpm run deploy`  | Deploy via Void (CI uses this path)  |
| `pnpm run lint`    | Lint with `vp lint`                  |
| `pnpm run fmt`     | Format with `vp fmt`                 |

Commits are formatted automatically: run `git config core.hooksPath .githooks` once per clone to install the pre-commit hook, which runs `vp fmt` and restages whatever it changed.

## Support

Open an issue on [GitHub Issues](https://github.com/ankitk26/betterlist/issues).
