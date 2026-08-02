import { json, error } from '@sveltejs/kit';
import { incrementView, getViews } from '$lib/server/db';
import { getPost } from '$lib/posts';
import type { RequestHandler } from './$types';

// Dynamic write endpoint — must not be prerendered.
export const prerender = false;

// Rate limiting is deliberately lightweight: a per-post, httpOnly cookie means a
// given browser only bumps the counter once per window (refreshes, prefetches
// and curl-in-a-loop from one client don't inflate it). Scoped to the post's
// path so cookies stay bounded. A determined actor can clear cookies — that's an
// acceptable trade for a personal blog vs. IP tracking or a rate-limit backend.
const DEDUPE_WINDOW = 60 * 60 * 12; // 12 hours

export const POST: RequestHandler = async ({ params, cookies }) => {
	const { slug } = params;
	if (!getPost(slug)) throw error(404, 'Unknown post');

	const cookieName = `v_${slug}`;
	if (cookies.get(cookieName)) {
		const counts = await getViews([slug]);
		return json({ count: counts[slug] ?? 0, counted: false });
	}

	const count = await incrementView(slug);
	cookies.set(cookieName, '1', {
		path: `/post/${slug}`,
		maxAge: DEDUPE_WINDOW,
		httpOnly: true,
		sameSite: 'lax'
	});
	return json({ count: count ?? 0, counted: true });
};
