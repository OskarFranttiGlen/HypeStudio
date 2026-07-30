<script lang="ts">
	import logo from '$lib/assets/logo.svg';

	interface Props {
		isSignedIn: boolean;
	}

	let { isSignedIn }: Props = $props();
</script>

<header class="header">
	<a class="wordmark" href="/">
		<img src={logo} alt="Hype Studio" width="2400" height="1309" />
	</a>
	<nav class="header-nav" aria-label="Primary">
		<a href="/docs/ARCHITECTURE">Docs</a>
		<a href="/docs/ROADMAP">Roadmap</a>
		<a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
		{#if isSignedIn}
			<a class="nav-cta" href="/dashboard">Dashboard</a>
		{/if}
	</nav>
</header>
