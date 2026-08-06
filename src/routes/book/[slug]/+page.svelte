<script lang="ts">
	import { page } from '$app/stores';
	import { SITE_URL, SITE_TITLE } from '$lib/config';
	import type { PageData } from './$types';

	export let data: PageData;

	$: canonical = `${SITE_URL}/book/${$page.params.slug}`;
</script>

<svelte:head>
	<title>{data.meta.title} · {SITE_TITLE}</title>
	<meta name="description" content={`${data.meta.title} by ${data.meta.author}`} />
	<link rel="canonical" href={canonical} />
</svelte:head>
<main class="pt-3">
	<a href="/post/bookshelf" class="font-mono text-xs opacity-50 hover:underline">← bookshelf</a>
	<div class="mt-3 flex gap-4">
		<img
			src={data.meta.cover}
			alt={data.meta.title}
			class="aspect-[2/3] w-28 shrink-0 rounded object-cover shadow-sm"
		/>
		<div class="min-w-0">
			<h1 class="text-2xl font-bold">{data.meta.title}</h1>
			<p class="mt-1 font-mono text-sm opacity-60">{data.meta.author}</p>
		</div>
	</div>
	<div class="post-body">
		<svelte:component this={data.component} />
	</div>
</main>
