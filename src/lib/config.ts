import { PUBLIC_SITE_URL } from '$env/static/public';

// Absolute site origin — needed for RSS, sitemap, canonical URLs and OG tags.
// This uses $env/static/public (inlined at BUILD time), not $env/dynamic/public.
// Dynamic public env would make the client load a runtime /_app/env.js module,
// which the Cloudflare edge can't serve (it treats /_app/* as static assets),
// 404-ing and breaking hydration. SITE_URL is a build-time constant anyway.
//
// PUBLIC_SITE_URL is always declared (vite.config.ts provides a localhost
// default), so a zero-config local build still works; real hosts set it in the
// build env, which takes precedence.
export const SITE_URL = (PUBLIC_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');

export const SITE_TITLE = 'Naval Monga';
export const SITE_DESCRIPTION =
	'Personal blog of Naval Monga — notes on software development and side projects.';
