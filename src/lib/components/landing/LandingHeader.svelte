<script lang="ts">
	import logo from '$lib/assets/logo.svg';
	import OAuthSignInForm from '$lib/components/auth/OAuthSignInForm.svelte';

	interface OAuthResult {
		ok: boolean;
		error: string | null;
		url: string | null;
	}

	interface Props {
		isSignedIn: boolean;
		callbackUrl: string;
		form?: OAuthResult | null;
	}

	let { isSignedIn, callbackUrl, form = null }: Props = $props();
</script>

<header class="header">
	<a class="wordmark" href="/">
		<img src={logo} alt="Hype Studio" width="2400" height="1309" />
	</a>
	<nav class="header-nav" aria-label="Primary">
		{#if isSignedIn}
			<a class="nav-cta" href="/dashboard">Dashboard</a>
		{:else}
			<OAuthSignInForm {callbackUrl} {form} compact />
		{/if}
	</nav>
</header>
