import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import type { Client } from '@libsql/client';

// The entire data layer: one table, two columns. No ORM, no migrations —
// the schema is stable enough that `CREATE TABLE IF NOT EXISTS` on first use
// is the whole "migration system".
//
// Client selection is runtime-portable:
//   • dev + `file:` URL  → the Node client (`@libsql/client`), so `pnpm dev`
//     works offline against a local SQLite file with zero setup.
//   • everything else     → the web client (`@libsql/client/web`), pure HTTPS to
//     Turso. This runs on Node, Vercel *and* Cloudflare Workers.
//
// The Node branch is gated on `dev` (a compile-time constant), so it — and its
// native binary — is tree-shaken out of every production build. That's what
// makes the Cloudflare (workerd) build work and silences the Vercel bundling
// warning about `@libsql/*-gnu`.

let clientPromise: Promise<Client | null> | undefined;
let ready: Promise<void> | null = null;

async function createDbClient(): Promise<Client | null> {
	const url = env.DATABASE_URL ?? 'file:local.db';
	const authToken = env.DATABASE_AUTH_TOKEN;
	try {
		if (dev && url.startsWith('file:')) {
			const { createClient } = await import('@libsql/client');
			return createClient({ url, authToken });
		}
		if (url.startsWith('file:')) return null; // no persistent file store in prod → degrade to 0
		const { createClient } = await import('@libsql/client/web');
		return createClient({ url, authToken });
	} catch (err) {
		console.warn('[views] could not create db client:', (err as Error).message);
		return null;
	}
}

function getClient(): Promise<Client | null> {
	if (!clientPromise) clientPromise = createDbClient();
	return clientPromise;
}

function ensureReady(db: Client): Promise<void> {
	if (!ready) {
		ready = db
			.execute(
				'CREATE TABLE IF NOT EXISTS views (slug TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0)'
			)
			.then(() => undefined)
			.catch((err) => {
				ready = null; // let the next call retry instead of caching the failure
				throw err;
			});
	}
	return ready;
}

// Every call degrades gracefully: an unreachable/unconfigured DB just means
// counts fall back to 0, so `pnpm dev` runs with no database at all.

export async function getViews(slugs: string[]): Promise<Record<string, number>> {
	const db = await getClient();
	if (!db || slugs.length === 0) return {};
	try {
		await ensureReady(db);
		const placeholders = slugs.map(() => '?').join(',');
		const { rows } = await db.execute({
			sql: `SELECT slug, count FROM views WHERE slug IN (${placeholders})`,
			args: slugs
		});
		return Object.fromEntries(rows.map((r) => [r.slug as string, Number(r.count)]));
	} catch (err) {
		console.warn('[views] read failed, defaulting to 0:', (err as Error).message);
		return {};
	}
}

export async function incrementView(slug: string): Promise<number | null> {
	const db = await getClient();
	if (!db) return null;
	try {
		await ensureReady(db);
		const { rows } = await db.execute({
			sql: `INSERT INTO views (slug, count) VALUES (?, 1)
			      ON CONFLICT(slug) DO UPDATE SET count = count + 1
			      RETURNING count`,
			args: [slug]
		});
		return rows.length ? Number(rows[0].count) : null;
	} catch (err) {
		console.warn('[views] increment failed:', (err as Error).message);
		return null;
	}
}
