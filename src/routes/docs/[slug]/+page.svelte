<script lang="ts">
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';

	let { data } = $props();
</script>

<svelte:head>
	<title>{data.title} · Hype Studio Docs</title>
</svelte:head>

<div class="docs-page">
	<header class="docs-header">
		<a class="back" href="/">← Home</a>
		<img class="docs-logo" src={logo} alt="Hype Studio" width="2400" height="1309" />
	</header>

	<main class="docs-main">
		<nav class="docs-nav" aria-label="Documentation">
			<a href="/docs/ARCHITECTURE" class:active={page.url.pathname.endsWith('/ARCHITECTURE')}
				>Architecture</a
			>
			<a href="/docs/HYPE_ENGINE" class:active={page.url.pathname.endsWith('/HYPE_ENGINE')}
				>Hype Engine</a
			>
			<a
				href="/docs/OVERLAY_PROTOCOL"
				class:active={page.url.pathname.endsWith('/OVERLAY_PROTOCOL')}>Overlay</a
			>
			<a
				href="/docs/SENTIMENT_PIPELINE"
				class:active={page.url.pathname.endsWith('/SENTIMENT_PIPELINE')}>Sentiment</a
			>
			<a href="/docs/KICK_OAUTH" class:active={page.url.pathname.endsWith('/KICK_OAUTH')}
				>Kick OAuth</a
			>
			<a href="/docs/DATABASE" class:active={page.url.pathname.endsWith('/DATABASE')}>Database</a>
			<a href="/docs/DESIGN_TOKENS" class:active={page.url.pathname.endsWith('/DESIGN_TOKENS')}
				>Design Tokens</a
			>
			<a href="/docs/ROADMAP" class:active={page.url.pathname.endsWith('/ROADMAP')}>Roadmap</a>
		</nav>

		<article class="docs-content">
			<h1>{data.title}</h1>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html data.html}
		</article>
	</main>
</div>

<style>
	.docs-page {
		max-width: 1100px;
		margin: 0 auto;
		padding: 0 1.25rem 4rem;
	}
	.docs-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 1.25rem 0;
		border-bottom: 1px solid var(--color-border);
		position: sticky;
		top: 0;
		background: color-mix(in srgb, var(--color-kick-dark-bg) 92%, transparent);
		backdrop-filter: blur(8px);
		z-index: 10;
	}
	.back {
		color: var(--color-muted-foreground);
		text-decoration: none;
		font-size: 0.9rem;
	}
	.back:hover {
		color: var(--color-kick-green);
	}
	.docs-logo {
		height: 36px;
		width: auto;
	}
	.docs-main {
		display: grid;
		grid-template-columns: 200px 1fr;
		gap: 2rem;
		padding-top: 2rem;
	}
	.docs-nav {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		position: sticky;
		top: 5rem;
		align-self: start;
	}
	.docs-nav a {
		color: var(--color-muted-foreground);
		text-decoration: none;
		font-size: 0.85rem;
		padding: 0.35rem 0.6rem;
		border-radius: 0.4rem;
		transition:
			color 0.15s ease,
			background 0.15s ease;
	}
	.docs-nav a:hover {
		color: var(--color-foreground);
		background: var(--color-card);
	}
	.docs-nav a.active {
		color: var(--color-kick-green);
		background: color-mix(in srgb, var(--color-kick-green) 10%, transparent);
	}
	.docs-content {
		color: var(--color-foreground);
		line-height: 1.7;
		font-size: 0.95rem;
		min-width: 0;
	}
	.docs-content :global(h1) {
		font-family: var(--font-pixel);
		font-size: 1.25rem;
		color: var(--color-kick-green);
		margin: 0 0 1.5rem;
		letter-spacing: 0.03em;
	}
	.docs-content :global(h2) {
		font-size: 1.15rem;
		margin: 2rem 0 0.75rem;
		color: var(--color-foreground);
		border-bottom: 1px solid var(--color-border);
		padding-bottom: 0.4rem;
	}
	.docs-content :global(h3) {
		font-size: 1rem;
		margin: 1.5rem 0 0.5rem;
		color: var(--color-foreground);
	}
	.docs-content :global(p) {
		margin: 0 0 1rem;
		color: var(--color-foreground);
	}
	.docs-content :global(code) {
		background: var(--color-card);
		padding: 0.15rem 0.4rem;
		border-radius: 0.3rem;
		font-size: 0.85em;
		color: var(--color-kick-green);
	}
	.docs-content :global(pre) {
		background: var(--color-card);
		border: 1px solid var(--color-border);
		border-radius: 0.5rem;
		padding: 1rem;
		overflow-x: auto;
		margin: 0 0 1.25rem;
	}
	.docs-content :global(pre code) {
		background: none;
		padding: 0;
		color: var(--color-foreground);
		font-size: 0.85rem;
	}
	.docs-content :global(ul),
	.docs-content :global(ol) {
		padding-left: 1.5rem;
		margin: 0 0 1.25rem;
	}
	.docs-content :global(li) {
		margin: 0.25rem 0;
	}
	.docs-content :global(a) {
		color: var(--color-kick-green);
		text-decoration: none;
	}
	.docs-content :global(a:hover) {
		text-decoration: underline;
	}
	.docs-content :global(table) {
		border-collapse: collapse;
		width: 100%;
		margin: 0 0 1.25rem;
		font-size: 0.85rem;
	}
	.docs-content :global(th),
	.docs-content :global(td) {
		border: 1px solid var(--color-border);
		padding: 0.5rem 0.75rem;
		text-align: left;
	}
	.docs-content :global(th) {
		background: var(--color-card);
		color: var(--color-foreground);
	}
	.docs-content :global(blockquote) {
		border-left: 3px solid var(--color-kick-green);
		margin: 0 0 1.25rem;
		padding: 0.5rem 1rem;
		color: var(--color-muted-foreground);
		background: var(--color-card);
		border-radius: 0 0.4rem 0.4rem 0;
	}
	.docs-content :global(hr) {
		border: none;
		border-top: 1px solid var(--color-border);
		margin: 2rem 0;
	}

	@media (max-width: 700px) {
		.docs-main {
			grid-template-columns: 1fr;
		}
		.docs-nav {
			position: static;
			flex-direction: row;
			flex-wrap: wrap;
			gap: 0.35rem;
		}
		.docs-nav a {
			font-size: 0.8rem;
		}
	}
</style>
