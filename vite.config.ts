import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// Ensure PUBLIC_SITE_URL is always declared so $env/static/public can inline it,
// even for a zero-config local build. Real hosts (Vercel/Cloudflare) set it in
// the build env, which takes precedence over this default.
process.env.PUBLIC_SITE_URL ||= 'http://localhost:5173';

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		fs: {
			// Posts live in /posts at the repo root, outside SvelteKit's default
			// dev-server allow list (src, node_modules, .svelte-kit). Allow it so
			// the dev server can serve the markdown modules.
			allow: ['posts']
		}
	}
});
