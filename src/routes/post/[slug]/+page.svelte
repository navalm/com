<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { SITE_URL, SITE_TITLE } from '$lib/config';
	import { copyCode } from '$lib/copyCode';
	import type { PageData } from './$types';

	export let data: PageData;

	$: canonical = `${SITE_URL}/post/${$page.params.slug}`;

	// Fetched after render so bots/prefetch that don't run JS don't inflate counts.
	let views: number | null = null;

	onMount(async () => {
		try {
			const res = await fetch(`/post/${$page.params.slug}/views`, { method: 'POST' });
			if (res.ok) views = (await res.json()).count;
		} catch {
			// No DB configured (e.g. local dev) — just leave the count blank.
		}
	});
</script>

<svelte:head>
	<title>{data.meta.title} · {SITE_TITLE}</title>
	<meta name="description" content={data.description} />
	<link rel="canonical" href={canonical} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={data.meta.title} />
	<meta property="og:description" content={data.description} />
	<meta property="og:url" content={canonical} />
	<meta property="article:published_time" content={data.meta.date} />
	{#each data.meta.tags as tag}
		<meta property="article:tag" content={tag} />
	{/each}
	<meta name="twitter:card" content="summary" />
</svelte:head>
<main class="pt-3">
	<h1>{data.meta.title}</h1>
	<span class="flex items-start text-xs opacity-50 font-mono gap-3 my-3">
		<span>@navalm</span>
		<span>{data.meta.date}</span>
		<span class="grow flex flex-wrap gap-x-2 gap-y-1">
			<span>tags:</span>
			{#each data.meta.tags as tag}
				<a href={`/tags?tag=${encodeURIComponent(tag)}`} class="hover:underline">{tag}</a>
			{/each}
		</span>
		<span>views: {views ?? '—'}</span>
	</span>
	{#key $page.params.slug}
		<div class="post-body" use:copyCode>
			<svelte:component this={data.component} />
		</div>
	{/key}
</main>
