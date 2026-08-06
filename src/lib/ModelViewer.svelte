<script>
	import { onMount } from 'svelte';

	export let src;
	export let alt = '3D model';
	export let poster = undefined;
  export let envImg = undefined;

	// @google/model-viewer registers the <model-viewer> custom element and touches
	// window/customElements at import time, so it can't run during prerender. The
	// element below renders as inert HTML server-side and upgrades once the module
	// loads on the client. Dynamic-importing here (not at the top of a shared route)
	// also keeps the ~hundreds-of-KB library in this component's own chunk, off every
	// other page.
	let loaded = false;
	onMount(async () => {
		await import('@google/model-viewer');
		loaded = true;
	});
</script>

<!-- svelte-ignore a11y-missing-attribute -->
<model-viewer
	{src}
	{alt}
	{poster}
  environment-image={envImg}
	camera-controls
	auto-rotate
	ar
	shadow-intensity="1"
	class="my-4 block h-[420px] w-full rounded-md"
>
	{#if !loaded}
		<span slot="poster" class="grid h-full place-items-center font-mono text-xs opacity-50">
			loading 3D model…
		</span>
	{/if}
</model-viewer>
