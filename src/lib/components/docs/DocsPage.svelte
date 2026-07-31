<script lang="ts">
	import logo from '$lib/assets/logo.svg';

	interface Props {
		title: string;
		html: string;
		pathname: string;
	}

	let { title, html, pathname }: Props = $props();
	const links = [
		{ slug: 'ARCHITECTURE', label: 'Architecture' },
		{ slug: 'HYPE_ENGINE', label: 'Hype Engine' },
		{ slug: 'OVERLAY_PROTOCOL', label: 'Overlay' },
		{ slug: 'SENTIMENT_PIPELINE', label: 'Sentiment' },
		{ slug: 'KICK_OAUTH', label: 'Kick OAuth' },
		{ slug: 'DATABASE', label: 'Database' },
		{ slug: 'DESIGN_TOKENS', label: 'Design Tokens' },
		{ slug: 'TESTING', label: 'Testing' },
		{ slug: 'ROADMAP', label: 'Roadmap' }
	];
</script>

<div class="docs-page">
	<header class="docs-header">
		<a class="back" href="/">← Home</a>
		<img class="docs-logo" src={logo} alt="Hype Studio" width="2400" height="1309" />
	</header>
	<main class="docs-main">
		<nav class="docs-nav" aria-label="Documentation">
			{#each links as link (link.slug)}
				<a
					href={`/docs/${link.slug}`}
					class={pathname.endsWith(`/${link.slug}`) ? 'active' : undefined}>{link.label}</a
				>
			{/each}
		</nav>
		<article class="docs-content">
			<h1>{title}</h1>
			<!-- eslint-disable-next-line svelte/no-at-html-tags -->
			{@html html}
		</article>
	</main>
</div>
