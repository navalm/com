# CLAUDE.md

Personal blog for Naval Monga. SvelteKit 2 / Svelte 5, fully prerendered, deployable to
Vercel or Cloudflare Pages from the same repo.

## Architecture (and why)

- **Content is markdown files in `/posts`** — the single source of truth. Each file has
  YAML frontmatter (`title`, `date`, `tags`) and a markdown body. The filename minus `.md`
  is the slug/URL. There is deliberately **no CMS, no upload step, no registry**.
- **Posts are auto-discovered** via `import.meta.glob('/posts/*.md')` in `src/lib/posts.ts`
  (eager glob for metadata listing, lazy glob for the compiled body component).
- **Post pages prerender to static HTML at build time** (`export const prerender = true`
  in `src/routes/post/[slug]/+page.ts`, with an `entries` generator from the slug list).
  mdsvex compiles markdown → Svelte components at build, never per-request.
- **The entire site is prerendered/static** — home, about, posts, RSS, sitemap. The only
  runtime code is two endpoints: `GET /views` (batch counts for the homepage) and
  `POST /post/[slug]/views` (increment). Home and posts fetch counts client-side on mount so
  the pages themselves stay static.
- **The only dynamic state is per-post view counts**, stored in **raw libSQL/Turso**
  (`src/lib/server/db.ts`). Everything else is static and lives in git.
- **RSS (`/rss.xml`) and sitemap (`/sitemap.xml`)** are prerendered endpoints built from the
  `posts` list. SEO meta (description/OG/canonical) lives in each page's `<svelte:head>`;
  descriptions are generated from the raw markdown via `src/lib/excerpt.ts` (`toExcerpt`).
- **Absolute URLs** (RSS/sitemap/canonical/OG) come from `SITE_URL` in `src/lib/config.ts`,
  driven by the `PUBLIC_SITE_URL` env var (falls back to localhost).

Historical note: this replaced an Upstash Redis backend where content lived as markdown blobs
in Redis hashes, metadata in a hand-maintained `posts.json`, and posts were pushed with a
fire-and-forget `posts.js` script. Redis was dropped for portability — libSQL runs as a local
file in dev and hosted Turso in prod with identical code, and is swappable to Postgres.

## Views store — conventions

- `src/lib/server/db.ts` is the **entire** data layer: one `views` table (slug, count). No
  ORM, no migrations — `CREATE TABLE IF NOT EXISTS` runs once on first use. Client is built
  from `DATABASE_URL` (defaults to `file:local.db`) + optional `DATABASE_AUTH_TOKEN`.
  (Drizzle was intentionally removed as overkill for one counter; add it back only if a
  second table appears.)
- **Client selection is runtime-portable** and must stay that way: dev + a `file:` URL uses
  the Node client (`@libsql/client`) for offline SQLite; everything else uses the web client
  (`@libsql/client/web`, pure HTTPS to Turso). The Node branch is gated on `dev` (a
  compile-time constant) so it's tree-shaken out of prod builds — that's what makes the
  Cloudflare (workerd) build work and keeps the Vercel bundle free of native bindings. Do not
  import `@libsql/client` at the top level or the native dep leaks back into prod.
- **Every DB call degrades gracefully** (try/catch → returns 0 / null). This is what lets
  `pnpm dev` run with no database configured. Preserve this — do not make the site hard-fail
  when the DB is unreachable.
- Increment is an **atomic upsert** (`INSERT … ON CONFLICT DO UPDATE SET count = count + 1
RETURNING count`), never read-modify-write.
- View counting happens **client-side** (`onMount` → `POST /post/[slug]/views`) so JS-less
  bots and link prefetches don't inflate counts. That endpoint has `prerender = false` and
  rate-limits via a per-post httpOnly cookie (one count per browser per 12h).

## Adding a post

Drop a file in `/posts` with frontmatter — nothing else to touch:

```markdown
---
title: My new post
date: '2026-07-31'
tags:
  - svelte
---

## Body
```

## Commands

Package manager is **pnpm 9** (Node is v20, so `pnpm@latest` won't run — use `pnpm@9` /
`corepack pnpm@9.15.9`). Key scripts:

- `pnpm dev` / `pnpm build` / `pnpm preview`
- `pnpm check` — svelte-check type-check
- `pnpm lint` — Prettier + ESLint

There are no DB migration scripts — the table is created on first use.

## Deployment notes

**Dual-target: Vercel or Cloudflare from the same repo.** `svelte.config.js` picks the adapter
from the build env — `CF_PAGES` ⇒ `adapter-cloudflare`, otherwise `adapter-vercel`. Build the
Cloudflare output locally with `CF_PAGES=1 pnpm build` (writes to `.svelte-kit/cloudflare`).

Env vars needed on either host:

- `PUBLIC_SITE_URL` — real domain (RSS/sitemap/canonical/OG depend on it).
- `DATABASE_URL` (`libsql://…turso.io`) + `DATABASE_AUTH_TOKEN` — view counts. No migration
  step; the table is auto-created on first write. In prod always use a remote Turso URL
  (`file:` degrades to 0 there, since serverless/edge filesystems aren't persistent).

Cloudflare Pages specifics:

- `wrangler.toml` sets `pages_build_output_dir = .svelte-kit/cloudflare` and
  `compatibility_flags = ["nodejs_compat"]`.
- In the Pages project: build command `pnpm build` (CF sets `CF_PAGES` automatically), output
  dir `.svelte-kit/cloudflare`. Set the env vars above in the Pages dashboard.
- The Worker only runs the two `/views` endpoints; everything else is served static from the
  CDN (see the generated `_routes.json`).
- adapter-cloudflare is pinned to v4 because v5 pulls wrangler 4, which needs Node ≥ 22 (local
  is Node 20). CF's own build image is fine with either; bump when local Node is upgraded.

## Constraints

- **Visual look is intentionally fixed** — the markup/styling in the `.svelte` files should be
  preserved. Behavior, data, and tooling are open to change; the visual design is not.
