# betterlist

betterlist is a Spotify playlist management app built with TanStack Start, deployed with Void.

## Features

### Playlist Management

- Create, rename, and edit playlists
- Add, remove, and bulk delete tracks
- Remove duplicate tracks

### Library & Discovery

- Browse saved albums, artists, and liked songs
- Search across all content
- View artist discographies and album details

### Music Insights

- Personal listening stats (short, medium, and long-term)
- Recently played tracks and top artists

## Tech Stack

**Frontend**

- [TanStack Start](https://tanstack.com/start), [Router](https://tanstack.com/router), [Query](https://tanstack.com/query)
- [React](https://react.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [Shadcn/ui](https://ui.shadcn.com/)

**Backend**

- [Void](https://void.cloud) - Build, database, and deployment platform (Cloudflare target)
- [Better Auth](https://www.better-auth.com/) - Authentication library
- [Drizzle ORM](https://orm.drizzle.team/) via `void/db` - Database access
- [Cloudflare D1](https://developers.cloudflare.com/d1/) - SQLite database
- [Spotify Web API](https://developer.spotify.com/documentation/web-api) - Music data API

## Installation

### Prerequisites

- Node.js 18+
- [pnpm](https://pnpm.io/)
- Cloudflare account
- Spotify Developer account

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/betterlist.git
   cd betterlist
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Connect your Cloudflare account:

   ```bash
   pnpm exec void connect --platform cloudflare
   ```

4. Create a `.env` file in the root directory:

   ```env
   # Better Auth (Required)
   BETTER_AUTH_SECRET=your_random_secret_key
   BETTER_AUTH_URL=<public_dev_url>

   # Spotify OAuth (Required)
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret

   # Dev tooling (optional)
   NGROK_AUTHTOKEN=your_ngrok_authtoken
   ```

   Environment names are declared in `env.ts`; set production values with
   `void secret put <NAME>`.

5. Set up the database schema (local D1):

   ```bash
   pnpm exec void db push
   ```

6. Start ngrok tunnel (in a separate terminal):

   ```bash
   ngrok http 3000
   ```

7. Run the development server:

   ```bash
   pnpm run dev
   ```

8. Open your browser and navigate to your ngrok URL

## Deployment

Deploy to Cloudflare Workers:

```bash
pnpm run deploy
```

This builds the app and deploys it via Void using the configuration in
`void.config.ts`. Schema changes follow the `void db` workflow:
`void db generate`, review the generated migration in `db/migrations/`,
commit it, then deploy — Void applies it to the remote database.

### Setup ngrok Tunnel

1. Install [ngrok](https://ngrok.com/download) and authenticate it
2. In a new terminal, create a tunnel:
   ```bash
   ngrok http 3000
   ```
3. Copy the HTTPS URL (e.g., `https://abc123.ngrok-free.app`)

### Configure Spotify App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Select your app and click **Edit Settings**
3. Add the following Redirect URI:
   ```
   https://<YOUR_NGROK_URL>/api/auth/callback/spotify
   ```
4. Save the changes

## Scripts

- `dev` - Start the development server
- `build` - Build for production
- `preview` - Preview the production build locally
- `deploy` - Build and deploy via Void (`void deploy --platform cloudflare`)
- `lint` - Lint with oxlint
- `fmt` - Format code with oxfmt
- `types` - Typecheck with tsc

## Support

Issues: [GitHub Issues](https://github.com/yourusername/betterlist/issues)
