<script>
	/** @type {import('$lib/books').BookMeta[]} */
	export let books = [];
</script>

<div class="my-4 grid grid-cols-3 gap-4 sm:grid-cols-4">
	{#each books as book (book.slug)}
		<a
			href={`/book/${book.slug}`}
			data-sveltekit-preload-data="tap"
			class="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 transition hover:-translate-y-0.5 hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-800/40 dark:hover:border-zinc-600"
		>
			<img
				src={book.cover}
				alt={book.title}
				loading="lazy"
				class="aspect-[2/3] w-full object-cover"
			/>
			<div class="flex min-w-0 flex-col p-2">
				<span class="truncate text-xs font-semibold leading-snug">{book.title}</span>
				<span class="mt-1 text-[10px] uppercase leading-none tracking-wide opacity-40">author</span>
				<span class="truncate text-xs leading-snug opacity-70">{book.author}</span>
			</div>
		</a>
	{/each}
</div>
