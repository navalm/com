import adapterVercel from '@sveltejs/adapter-vercel';
import adapterCloudflare from '@sveltejs/adapter-cloudflare';
import { mdsvex } from 'mdsvex';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const mdsvexConfig = {
	extensions: ['.md', '.svx']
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
