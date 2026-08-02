// Derives a plain-text excerpt from raw markdown — used for SEO meta
// descriptions and the RSS feed, so descriptions stay in sync with content
// without a separate hand-written field.
export function toExcerpt(raw: string, maxLength = 160): string {
	let text = raw
		.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '') // strip YAML frontmatter
		.replace(/```[\s\S]*?```/g, '') // fenced code blocks
		.replace(/^\s{0,3}#{1,6}\s+.*$/gm, '') // drop heading lines whole — a section
		// label like "## Description" is not prose we want in the excerpt.
		.replace(/<[^>]+>/g, '') // HTML tags (iframes, etc.)
		.replace(/!\[[^\]]*\]\([^)]*\)/g, '') // images
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // links -> link text
		.replace(/^\s{0,3}(>|[-*+]|\d+\.)\s+/gm, '') // quote/list markers (keep the text)
		.replace(/[*_`~]/g, '') // emphasis / inline-code markers
		.replace(/\s+/g, ' ') // collapse whitespace
		.trim();

	if (text.length <= maxLength) return text;
	const truncated = text.slice(0, maxLength);
	const lastSpace = truncated.lastIndexOf(' ');
	return truncated.slice(0, lastSpace > 0 ? lastSpace : maxLength).trimEnd() + '…';
}
