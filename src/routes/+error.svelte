<script lang="ts">
	import { page } from '$app/state';
	import ErrorPage from '$lib/components/errors/ErrorPage.svelte';
	import '$lib/components/errors/error-page.css';

	let { status, message } = $props();
	const code = $derived(status ?? 500);
	const isNotFound = $derived(code === 404);
</script>

<svelte:head>
	<title>{isNotFound ? 'Not found' : 'Something went wrong'} · Hype Studio</title>
</svelte:head>

<ErrorPage {code} {message} error={page.error} />
