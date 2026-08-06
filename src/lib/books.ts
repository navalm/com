// Auto-discovers every markdown file in /posts/books at build time. Adding a book =
// drop a `.md` file with frontmatter (title, author, cover) into /posts/books.
//
// This lives in a *subfolder* of /posts on purpose: the blog's post glob in
// posts.ts is `/posts/*.md`, which is non-recursive, so book files never leak into
// the homepage list, RSS, sitemap, or the /post/[slug] route. Books are their own
// collection with their own /book/[slug] route.

export interface BookMeta {
	slug: string;
	title: string;
	author: string;
	cover: string;
}

const metaModules = import.meta.glob('/posts/books/*.md', { eager: true }) as Record<
	string,
	{ metadata: Omit<BookMeta, 'slug'> }
>;

// Lazy loader for the compiled book body (the "notes" page), kept separate from the
// eager metadata so the shelf only pulls in the one body it renders.
const componentModules = import.meta.glob('/posts/books/*.md');

export const loadBookComponent = (slug: string) =>
	componentModules[`/posts/books/${slug}.md`] as
		| (() => Promise<{ default: import('svelte').ComponentType }>)
		| undefined;

const slugFromPath = (path: string): string => path.split('/').pop()!.replace(/\.md$/, '');

export const books: BookMeta[] = Object.entries(metaModules)
	.map(([path, mod]) => ({ slug: slugFromPath(path), ...mod.metadata }))
	.sort((a, b) => a.title.localeCompare(b.title));

export const bookSlugs: string[] = books.map((b) => b.slug);

export const getBook = (slug: string): BookMeta | undefined => books.find((b) => b.slug === slug);
