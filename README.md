# navalm-blog

Personal blog. **Posts are just markdown files in [`/posts`](./posts)** — write one,
commit, deploy. There is no CMS, no upload step, and no manual registry.

## Stack

- **SvelteKit 2 / Svelte 5** — the whole site is prerendered to static HTML at build time
  (home, about, posts, feeds). The only runtime code is two tiny view-count endpoints.
- **mdsvex** — markdown (with frontmatter) compiled to components at build time.
- **libSQL / Turso** — stores the one piece of dynamic state: view counts. One table, no
  ORM/migrations. Local SQLite file in dev, hosted Turso in prod. (SQLite↔Turso is a drop-in;
  a Postgres move is a small rewrite.)
- **RSS + sitemap + SEO** — `/rss.xml`, `/sitemap.xml`, and per-page OG/description meta,
  all generated from the posts.
- **Vercel _or_ Cloudflare** — the adapter is chosen from the build env, so the same repo
  deploys to either with no code changes.

## Writing a post

Drop a file in `/posts`:

```markdown
---
title: My new post
date: '2026-07-31'
tags:
  - svelte
  - notes
---

## Hello

Body goes here...
```

`import.meta.glob` auto-discovers it — the filename (minus `.md`) is the slug/URL.
No other file to touch.

## Local development

```bash
pnpm install
pnpm dev          # http://localhost:5173 — works fully offline
```

No database setup needed: the app defaults to a local `file:local.db` (the `views` table is
created on first request), and if even that is unavailable the site still runs with counts at
`0`/`—`.

## Production config

Set these env vars on whichever host you deploy to:

```
PUBLIC_SITE_URL=https://your-domain.com            # RSS/sitemap/canonical/OG absolute URLs
DATABASE_URL=libsql://navalm-blog-<org>.turso.io   # view counts (remote Turso in prod)
DATABASE_AUTH_TOKEN=...
```

For view counts, create a Turso DB (`turso db create navalm-blog`, then
`turso db show --url …` / `turso db tokens create …`). The table auto-creates on first write —
there's no migration step. See [`.env.example`](./.env.example). In production always use a
remote Turso URL (a `file:` DB isn't persistent on serverless/edge).

### Deploying

The adapter is chosen automatically from the build env, so **the same repo builds on either
host**:

- **Vercel** — connect the repo; default build (`pnpm build`) uses `adapter-vercel`.
- **Cloudflare Pages** — connect the repo (or a branch). Cloudflare sets `CF_PAGES`, so the
  build switches to `adapter-cloudflare` on its own. Settings: build command `pnpm build`,
  output directory `.svelte-kit/cloudflare`. `wrangler.toml` provides the rest
  (`nodejs_compat`, output dir). Add the env vars above in the Pages dashboard.

  Build the Cloudflare output locally to sanity-check: `CF_PAGES=1 pnpm build`.

Only the two view-count endpoints run at the edge; every page is served as a static asset.

## Scripts

| Command        | What it does                        |
| -------------- | ----------------------------------- |
| `pnpm dev`     | Dev server                          |
| `pnpm build`   | Production build (prerenders posts) |
| `pnpm preview` | Preview the production build        |
| `pnpm check`   | Type-check                          |
| `pnpm lint`    | Prettier + ESLint                   |
