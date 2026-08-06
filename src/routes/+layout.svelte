<script>
	import '../app.css';
	import { SITE_TITLE } from '$lib/config';
</script>

<svelte:head>
	<meta property="og:site_name" content={SITE_TITLE} />
	<link rel="alternate" type="application/rss+xml" title={SITE_TITLE} href="/rss.xml" />
</svelte:head>
<header>
	<nav class="flex justify-between items-center">
		<a href="/"><h1 class="font-bold md:text-xl">Naval Monga</h1></a>
		<span class="flex gap-3 font-mono text-sm">
			<a href="/tags">Tags</a>
			<a href="/about">About</a>
			<a href="https://github.com/navalm" target="_blank">GitHub</a>
		</span>
	</nav>
</header>
<slot />
