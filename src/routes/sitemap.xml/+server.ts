import { posts } from '$lib/posts';
import { SITE_URL } from '$lib/config';
import type { RequestHandler } from './$types';

export const prerender = true;

export const GET: RequestHandler = async () => {
	const urls = [
		{ loc: SITE_URL },
		{ loc: `${SITE_URL}/about` },
		...posts.map((p) => ({ loc: `${SITE_URL}/post/${p.slug}`, lastmod: p.date }))
	];

	const body = urls
		.map(
			(u) =>
				`  <url><loc>${u.loc}</loc>${'lastmod' in u ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`
		)
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;

	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
