import { posts } from '$lib/posts';
import { toExcerpt } from '$lib/excerpt';
import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION } from '$lib/config';
import type { RequestHandler } from './$types';

export const prerender = true;

// Raw post sources (eager, server-only) so we can generate feed descriptions.
const raw = import.meta.glob('/posts/*.md', {
	eager: true,
	query: '?raw',
	import: 'default'
}) as Record<string, string>;

const esc = (s: string) =>
	s.replace(
		/[<>&'"]/g,
		(c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[c]!
	);

export const GET: RequestHandler = async () => {
	const items = posts
		.map((p) => {
			const link = `${SITE_URL}/post/${p.slug}`;
			const description = toExcerpt(raw[`/posts/${p.slug}.md`] ?? '');
			return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${esc(description)}</description>
    </item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_TITLE)}</title>
    <link>${SITE_URL}</link>
    <description>${esc(SITE_DESCRIPTION)}</description>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

	return new Response(xml, {
		headers: {
			'Content-Type': 'application/rss+xml',
			'Cache-Control': 'max-age=0, s-maxage=3600'
		}
	});
};
