# Work diaries

A shared work journal. Each day you post what you did, with photos if you like, and your team can read, react and comment. It works like a small social feed for work logs.

## Features

- Posts with a title, text and photos, tagged by topic
- A feed of everyone's posts, a search, and a profile page with your own history
- Emoji reactions and threaded comments
- An activity page showing reactions and replies to your posts
- Sign in with email, GitHub or Google
- Photos stored on Cloudflare R2, served through the API when the bucket is private

## Stack

Next.js for the web app, a Hono API with oRPC, PostgreSQL with Drizzle, and Better Auth, in a Turborepo monorepo.

```
apps/web        Next.js front end
apps/server     Hono API, auth and the R2 file proxy
packages/api    API routes: posts, comments, reactions, tags
packages/db     Drizzle schema and seed data
packages/auth   Better Auth setup
```

## Running it

```bash
pnpm install
cp apps/server/.env.example apps/server/.env   # then fill it in
pnpm db:push
pnpm dev
```

The web app runs on http://localhost:3001 and the API on http://localhost:3000.

`apps/server/.env` needs `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`, the GitHub and Google OAuth client ID and secret, and the R2 settings (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_PUBLIC_URL` if the bucket is public).

OAuth callback URLs:

- GitHub: `http://localhost:3000/api/auth/callback/github`
- Google: `http://localhost:3000/api/auth/callback/google`
