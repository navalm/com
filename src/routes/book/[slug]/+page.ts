import { error } from '@sveltejs/kit';
import { getBook, loadBookComponent, bookSlugs } from '$lib/books';
import type { EntryGenerator, PageLoad } from './$types';

// Book pages are static per slug — prerendered to plain HTML at build time.
export const prerender = true;

export const entries: EntryGenerator = () => bookSlugs.map((slug) => ({ slug }));

export const load: PageLoad = async ({ params }) => {
	const meta = getBook(params.slug);
	const loader = loadBookComponent(params.slug);
	if (!meta || !loader) throw error(404, `No book named "${params.slug}"`);

	const mod = await loader();
	return { component: mod.default, meta };
};
