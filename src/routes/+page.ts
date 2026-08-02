import { posts } from '$lib/posts';
import type { PageLoad } from './$types';

// Fully static: only post metadata (from the repo) is needed to render the list.
// View counts are hydrated client-side from GET /views so this page can prerender.
export const prerender = true;

export const load: PageLoad = () => ({ posts });
