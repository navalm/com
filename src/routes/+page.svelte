<script>
	import { onMount } from 'svelte';
	import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION } from '$lib/config';
	/** @type {import('./$types').PageData} */
	export let data;

	// Page is prerendered; counts are hydrated from the dynamic endpoint on mount.
	/** @type {Record<string, number>} */
	let views = {};
	onMount(async () => {
		try {
			const res = await fetch('/views');
			if (res.ok) views = await res.json();
		} catch {
			// No DB configured — counts stay blank.
		}
	});
</script>

<svelte:head>
	<title>{SITE_TITLE}</title>
	<meta name="description" content={SITE_DESCRIPTION} />
	<link rel="canonical" href={SITE_URL} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={SITE_TITLE} />
	<meta property="og:description" content={SITE_DESCRIPTION} />
	<meta property="og:url" content={SITE_URL} />
</svelte:head>
<main class="font-mono text-sm pt-3">
	<header class="flex gap-3">
		<span>date</span>
		<span class="grow">title</span>
		<span>views</span>
	</header>
	<hr class="bg-zinc-400/20 dark:bg-zinc-100/15 my-2 h-[2px]" />
	<ul class="flex flex-col gap-3 list-none pl-0">
		{#each data.posts as post (post.slug)}
			<li>
				<a data-sveltekit-preload-data="tap" href={`post/${post.slug}`} class="flex gap-3">
					<span>{post.date?.split('-')[0] ?? ''}</span>
					<span class="grow">{post.title}</span>
					<span>{views[post.slug] ?? ''}</span>
				</a>
			</li>
		{/each}
	</ul>
</main>
