import { posts } from '$lib/posts';
import type { PageLoad } from './$types';

// Fully static: post metadata (with frontmatter tags) comes from the repo.
// Filtering happens client-side, so this page can still prerender.
// View counts are hydrated client-side from GET /views, same as the home page.
export const prerender = true;

export const load: PageLoad = () => {
	// Unique tag list across all posts, alphabetised for a stable filter bar.
	const tags = [...new Set(posts.flatMap((p) => p.tags ?? []))].sort((a, b) =>
		a.localeCompare(b)
	);
	return { posts, tags };
};
