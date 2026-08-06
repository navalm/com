// Svelte action: injects a "copy" button into every code block inside the node
// it's applied to. The post body is prerendered static HTML (via mdsvex + Shiki),
// so there are no Svelte components to hang a button off — we enhance the DOM after
// mount instead. Each block is already wrapped in a `.code-block` container (with a
// data-language for the CSS language indicator) at build time; we just anchor the
// button to it. Apply inside an {#key slug} block so it re-runs when navigating
// between posts.
export function copyCode(node: HTMLElement) {
	node.querySelectorAll<HTMLElement>('.code-block').forEach((container) => {
		// Guard against double-enhancing if the action somehow runs twice.
		if (container.querySelector('.copy-btn')) return;
		const pre = container.querySelector('pre');
		if (!pre) return;

		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'copy-btn';
		btn.textContent = 'copy';
		btn.setAttribute('aria-label', 'Copy code to clipboard');

		let reset: ReturnType<typeof setTimeout>;
		btn.addEventListener('click', async () => {
			const code = pre.querySelector('code')?.innerText ?? pre.innerText;
			try {
				await navigator.clipboard.writeText(code);
				btn.textContent = 'copied';
			} catch {
				btn.textContent = 'failed';
			}
			clearTimeout(reset);
			reset = setTimeout(() => (btn.textContent = 'copy'), 1500);
		});

		container.appendChild(btn);
	});

	return {};
}
