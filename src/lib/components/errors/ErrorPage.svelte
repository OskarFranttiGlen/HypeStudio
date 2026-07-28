<script lang="ts">
	import logo from '$lib/assets/logo.svg';

	interface Props {
		code: number;
		message?: string;
		error?: unknown;
	}

	let { code, message, error }: Props = $props();
	const isNotFound = $derived(code === 404);
	const description = $derived(
		message ??
			(isNotFound ? 'The page you’re looking for doesn’t exist.' : 'An unexpected error occurred.')
	);
</script>

<main class="error-page">
	<img class="logo" src={logo} alt="Hype Studio" width="2400" height="1309" />
	<h1>{code}</h1>
	<p class="title">{isNotFound ? 'Page not found' : 'Something went wrong'}</p>
	<p class="message">{description}</p>
	{#if import.meta.env.DEV && error}
		<details>
			<summary>Error details (dev only)</summary>
			<pre>{JSON.stringify(error, null, 2)}</pre>
		</details>
	{/if}
	<a class="btn" href="/">Back to home</a>
</main>
