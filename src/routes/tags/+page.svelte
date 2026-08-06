<script>
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { page } from '$app/stores';
	import { SITE_URL, SITE_TITLE } from '$lib/config';
	/** @type {import('./$types').PageData} */
	export let data;

	// Selected tag, or null for "all". Driven entirely by the `?tag=` query param
	// (unknown tags fall back to "all"), so the filters are plain links and the
	// URL, selection, and shareable state can never drift out of sync. The param
	// is only read in the browser: this page prerenders to static HTML, and
	// SvelteKit forbids depending on url.searchParams during prerender.
	$: requested = browser ? $page.url.searchParams.get('tag') : null;
	$: active = requested && data.tags.includes(requested) ? requested : null;

	$: filtered = active
		? data.posts.filter((p) => (p.tags ?? []).includes(/** @type {string} */ (active)))
		: data.posts;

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

	const DESCRIPTION = 'Browse posts by Naval Monga filtered by tag.';
</script>

<svelte:head>
	<title>Tags · {SITE_TITLE}</title>
	<meta name="description" content={DESCRIPTION} />
	<link rel="canonical" href={`${SITE_URL}/tags`} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={`Tags · ${SITE_TITLE}`} />
	<meta property="og:description" content={DESCRIPTION} />
	<meta property="og:url" content={`${SITE_URL}/tags`} />
</svelte:head>
<main class="font-mono text-sm pt-3">
	<nav class="flex flex-wrap gap-3 mb-3">
		<a
			href="/tags"
			data-sveltekit-noscroll
			class="hover:underline {active === null ? 'font-bold' : 'text-zinc-500'}"
		>
			all
		</a>
		{#each data.tags as tag (tag)}
			<a
				href={`/tags?tag=${encodeURIComponent(tag)}`}
				data-sveltekit-noscroll
				class="hover:underline {active === tag ? 'font-bold' : 'text-zinc-500'}"
			>
				{tag}
			</a>
		{/each}
	</nav>
	<header class="flex gap-3">
		<span>date</span>
		<span class="grow">title</span>
		<span>views</span>
	</header>
	<hr class="bg-zinc-400/20 dark:bg-zinc-100/15 my-2 h-[2px]" />
	<ul class="flex flex-col gap-3 list-none pl-0">
		{#each filtered as post (post.slug)}
			<li>
				<a data-sveltekit-preload-data="tap" href={`/post/${post.slug}`} class="flex gap-3">
					<span>{post.date?.split('-')[0] ?? ''}</span>
					<span class="grow">{post.title}</span>
					<span>{views[post.slug] ?? ''}</span>
				</a>
			</li>
		{/each}
	</ul>
</main>
