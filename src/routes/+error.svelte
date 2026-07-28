<script lang="ts">
	import { page } from '$app/state';
	import logo from '$lib/assets/logo.svg';

	let { status, message } = $props();

	const code = $derived(status ?? 500);
	const isNotFound = $derived(code === 404);
</script>

<svelte:head>
	<title>{isNotFound ? 'Not found' : 'Something went wrong'} · Hype Studio</title>
</svelte:head>

<main class="wrap">
	<img class="logo" src={logo} alt="Hype Studio" width="2400" height="1309" />
	<h1>{code}</h1>
	<p class="title">{isNotFound ? 'Page not found' : 'Something went wrong'}</p>
	<p class="message">
		{message ??
			(isNotFound ? 'The page you’re looking for doesn’t exist.' : 'An unexpected error occurred.')}
	</p>

	{#if import.meta.env.DEV && page.error}
		<details>
			<summary>Error details (dev only)</summary>
			<pre>{JSON.stringify(page.error, null, 2)}</pre>
		</details>
	{/if}

	<a class="btn" href="/">Back to home</a>
</main>

<style>
	.wrap {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 2rem;
		text-align: center;
	}
	.logo {
		width: min(50vw, 240px);
		height: auto;
		margin-bottom: 1rem;
	}
	h1 {
		font-family: var(--font-pixel);
		font-size: clamp(2rem, 8vw, 3.5rem);
		margin: 0;
		color: var(--color-kick-green);
		letter-spacing: 0.05em;
	}
	.title {
		font-size: 1.25rem;
		color: var(--color-foreground);
		margin: 0;
		font-weight: 600;
	}
	.message {
		color: var(--color-muted-foreground);
		max-width: 420px;
		margin: 0 0 1.5rem;
		line-height: 1.6;
	}
	details {
		background: var(--color-card);
		border: 1px solid var(--color-border);
		border-radius: 0.5rem;
		padding: 0.75rem 1rem;
		max-width: 560px;
		width: 100%;
		text-align: left;
		margin-bottom: 1.5rem;
	}
	summary {
		cursor: pointer;
		color: var(--color-muted-foreground);
		font-size: 0.85rem;
	}
	pre {
		margin: 0.5rem 0 0;
		font-size: 0.8rem;
		overflow-x: auto;
		color: #fca5a5;
	}
	.btn {
		font-family: var(--font-silk);
		font-size: 0.95rem;
		font-weight: 700;
		padding: 0.7rem 1.5rem;
		border-radius: 0.5rem;
		background: var(--color-kick-green);
		color: var(--color-kick-dark-bg);
		text-decoration: none;
		transition: filter 0.15s ease;
	}
	.btn:hover {
		filter: brightness(1.1);
	}
</style>
