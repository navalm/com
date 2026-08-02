import { error } from '@sveltejs/kit';
import { getPost, loadPostComponent, loadPostRaw, slugs } from '$lib/posts';
import { toExcerpt } from '$lib/excerpt';
import type { EntryGenerator, PageLoad } from './$types';

// Content is static per slug, so post pages are prerendered to plain HTML at
// build time. View counts are the only dynamic bit and are fetched client-side.
export const prerender = true;

export const entries: EntryGenerator = () => slugs.map((slug) => ({ slug }));

export const load: PageLoad = async ({ params }) => {
	const meta = getPost(params.slug);
	const loader = loadPostComponent(params.slug);
	if (!meta || !loader) throw error(404, `No post named "${params.slug}"`);

	const rawLoader = loadPostRaw(params.slug);
	const [mod, raw] = await Promise.all([loader(), rawLoader ? rawLoader() : Promise.resolve('')]);

	return { component: mod.default, meta, description: toExcerpt(raw) };
};
