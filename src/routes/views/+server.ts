import { json } from '@sveltejs/kit';
import { getViews } from '$lib/server/db';
import { slugs } from '$lib/posts';
import type { RequestHandler } from './$types';

// Batch view counts for the (prerendered) homepage, fetched client-side.
export const prerender = false;

// Cache at the CDN for a minute: counts don't need to be real-time, so a short
// s-maxage lets the edge absorb repeat homepage loads instead of hitting Turso
// on every request. `max-age=0` keeps browsers revalidating so a reader still
// sees a fresh-ish number, while the shared cache does the heavy lifting.
export const GET: RequestHandler = async () =>
	json(await getViews(slugs), {
		headers: { 'Cache-Control': 'max-age=0, s-maxage=60' }
	});
