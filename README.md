# Work-diaries

This project was created with [Better-T-Stack](https://github.com/AmanVarshney01/create-better-t-stack), a modern TypeScript stack that combines Next.js, Hono, ORPC, and more.

## Features

- **TypeScript** - For type safety and improved developer experience
- **Next.js** - Full-stack React framework
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **shadcn/ui** - Reusable UI components
- **Hono** - Lightweight, performant server framework
- **oRPC** - End-to-end type-safe APIs with OpenAPI integration
- **Node.js** - Runtime environment
- **Drizzle** - TypeScript-first ORM
- **PostgreSQL** - Database engine
- **Authentication** - Better-Auth
- **Biome** - Linting and formatting
- **Husky** - Git hooks for code quality
- **Turborepo** - Optimized monorepo build system

## Getting Started

First, install the dependencies:

```bash
pnpm install
```

## Database Setup

This project uses PostgreSQL with Drizzle ORM.

1. Make sure you have a PostgreSQL database set up.
2. Update your `apps/server/.env` file with your PostgreSQL connection details.

3. Apply the schema to your database:

```bash
pnpm run db:push
```

## Social Auth Setup (GitHub + Google)

The app now supports social sign-in with GitHub and Google.

Add these environment variables in `apps/server/.env`:

```bash
# Better Auth base URL (server origin)
BETTER_AUTH_URL=http://localhost:3000

# Web origin(s)
CORS_ORIGIN=http://localhost:3001
WEB_URL=http://localhost:3001
NEXT_PUBLIC_WEB_URL=http://localhost:3001

# OAuth providers
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

OAuth callback URLs:

- GitHub: `http://localhost:3000/api/auth/callback/github`
- Google: `http://localhost:3000/api/auth/callback/google`

### GitHub OAuth Steps

1. Open GitHub Developer Settings: `https://github.com/settings/developers`.
2. Create an OAuth App.
3. Set Homepage URL to your web app URL (for local: `http://localhost:3001`).
4. Set Authorization callback URL to `http://localhost:3000/api/auth/callback/github`.
5. Copy Client ID and Client Secret into `apps/server/.env`.

### Google OAuth Steps

1. Open Google Cloud Console and create/select a project.
2. Go to APIs & Services > Credentials > Create Credentials > OAuth client ID.
3. Choose Web application.
4. Add authorized redirect URI: `http://localhost:3000/api/auth/callback/google`.
5. Copy Client ID and Client Secret into `apps/server/.env`.

## R2 Storage Setup + Quick Fix Guide

Add these vars to `apps/server/.env`:

```bash
R2_ACCOUNT_ID=your_cloudflare_account_id
R2_ACCESS_KEY_ID=your_r2_access_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret_access_key
R2_BUCKET_NAME=your_bucket_name

# Optional public bucket domain. If missing, server proxies via /r2/:key.
R2_PUBLIC_URL=

# Used for fallback URL generation when R2_PUBLIC_URL is not set.
SERVER_URL=http://localhost:3000
```

Common upload failures and fixes:

1. `Missing required environment variable`:
   You missed one of the required R2 env vars above.
2. `AccessDenied`:
   The R2 API token/key does not have write access to the bucket.
3. `NoSuchBucket`:
   `R2_BUCKET_NAME` is wrong or bucket is in another account.
4. Uploaded URLs do not load:
   Set `R2_PUBLIC_URL` if bucket is public, otherwise use server proxy URLs (`/r2/:key`).


Then, run the development server:

```bash
pnpm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser to see the web application.
The API is running at [http://localhost:3000](http://localhost:3000).







## Project Structure

```text
Work-diaries/
├── apps/
│   ├── web/         # Frontend application (Next.js)
│   └── server/      # Backend API (Hono, ORPC)
├── packages/
│   ├── api/         # API layer / business logic
│   ├── auth/        # Authentication configuration & logic
│   └── db/          # Database schema & queries
```

## Available Scripts

- `pnpm run dev`: Start all applications in development mode
- `pnpm run build`: Build all applications
- `pnpm run dev:web`: Start only the web application
- `pnpm run dev:server`: Start only the server
- `pnpm run check-types`: Check TypeScript types across all apps
- `pnpm run db:push`: Push schema changes to database
- `pnpm run db:studio`: Open database studio UI
- `pnpm run check`: Run Biome formatting and linting
