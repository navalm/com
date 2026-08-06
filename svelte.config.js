import adapterVercel from '@sveltejs/adapter-vercel';
import adapterCloudflare from '@sveltejs/adapter-cloudflare';
import { mdsvex, escapeSvelte } from 'mdsvex';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { createHighlighter } from 'shiki';

// Highlight fenced code blocks at BUILD time with Shiki. The output is plain HTML
// baked into the prerendered pages — no client-side highlighting runtime, so the
// site stays fully static. Dual light/dark themes are emitted as CSS variables and
// switched via prefers-color-scheme in app.css.
const highlighter = await createHighlighter({
	themes: ['github-light', 'github-dark'],
	langs: [
		'javascript',
		'typescript',
		'jsx',
		'tsx',
		'svelte',
		'html',
		'css',
		'json',
		'yaml',
		'markdown',
		'bash',
		'shell',
		'python',
		'go',
		'rust',
		'sql',
		'diff',
		'java',
		'groovy',
		'xml'
	]
});
const loadedLangs = new Set(highlighter.getLoadedLanguages());

const mdsvexConfig = {
	extensions: ['.md', '.svx'],
	highlight: {
		highlighter: async (code, lang) => {
			// Unknown/omitted languages fall back to plain text (always available).
			const language = lang && loadedLangs.has(lang) ? lang : 'text';
			const html = escapeSvelte(
				highlighter.codeToHtml(code, {
					lang: language,
					themes: { light: 'github-light', dark: 'github-dark' }
				})
			);
			// Wrap in a container carrying the detected language so a static (no-JS)
			// indicator can be shown via CSS, and the copyCode action has an anchor
			// for its button. `language` is a known-safe id (a loaded lang or 'text').
			return `{@html \`<div class="code-block" data-language="${language}">${html}</div>\`}`;
		}
	}
};

// Pick the adapter from the host's build env: Cloudflare Pages sets CF_PAGES,
// everything else builds for Vercel. The same repo deploys to either platform
// with no code changes — set CF_PAGES=1 locally to build the Cloudflare output.
const adapter = process.env.CF_PAGES ? adapterCloudflare() : adapterVercel();

/** @type {import('@sveltejs/kit').Config} */
const config = {
	extensions: ['.svelte', '.svx', '.md'],
	preprocess: [vitePreprocess(), mdsvex(mdsvexConfig)],

	kit: {
		adapter
	}
};

export default config;
