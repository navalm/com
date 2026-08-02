// Auto-discovers every markdown file in /posts at build time.
// Adding a post = drop a `.md` file with frontmatter into /posts and commit.
// No manual registry, no upload step.

export interface PostMeta {
	slug: string;
	title: string;
	date: string;
	tags: string[];
}

// Eager-import the whole compiled module and read `.metadata`. (Using the
// `{ import: 'metadata' }` option instead triggers a spurious esbuild
// pre-bundling error in dev, since esbuild scans the .md before mdsvex adds
// the metadata export.)
const metaModules = import.meta.glob('/posts/*.md', { eager: true }) as Record<
	string,
	{ metadata: Omit<PostMeta, 'slug'> }
>;

// Lazy loaders for the compiled post components (body). Kept separate from the
// eager metadata above so a page only pulls in the one post body it renders.
const componentModules = import.meta.glob('/posts/*.md');

export const loadPostComponent = (slug: string) =>
	componentModules[`/posts/${slug}.md`] as
		(() => Promise<{ default: import('svelte').ComponentType }>) | undefined;

// Raw markdown source, loaded lazily, for deriving SEO/RSS excerpts.
const rawModules = import.meta.glob('/posts/*.md', { query: '?raw', import: 'default' });

export const loadPostRaw = (slug: string) =>
	rawModules[`/posts/${slug}.md`] as (() => Promise<string>) | undefined;

const slugFromPath = (path: string): string => path.split('/').pop()!.replace(/\.md$/, '');

export const posts: PostMeta[] = Object.entries(metaModules)
	.map(([path, mod]) => ({ slug: slugFromPath(path), ...mod.metadata }))
	.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export const slugs: string[] = posts.map((p) => p.slug);

export const getPost = (slug: string): PostMeta | undefined => posts.find((p) => p.slug === slug);
