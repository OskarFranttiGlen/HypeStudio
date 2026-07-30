<script lang="ts">
	import { page } from '$app/state';
	import OAuthSessionCard from '$lib/components/auth/OAuthSessionCard.svelte';
	import OAuthSignInCard from '$lib/components/auth/OAuthSignInCard.svelte';
	import OAuthTesterHeader from '$lib/components/auth/OAuthTesterHeader.svelte';
	import { kickOauthUserinfoUrl } from '$lib/kick-oauth';
	import '$lib/components/auth/oauth-tester.css';

	let { data, form } = $props();
	const callbackUrl = $derived(`${page.url.origin}/auth/callback`);
	const userinfoUrl = $derived(kickOauthUserinfoUrl(page.url.origin));
</script>

<svelte:head><title>Hype Studio — OAuth Tester</title></svelte:head>

<main class="oauth-page">
	<OAuthTesterHeader />
	{#if form && !form.ok}
		<div class="card error">
			<strong>Sign-in failed</strong>
			<pre>{form.error}</pre>
		</div>
	{/if}
	{#if data.session}
		<OAuthSessionCard session={data.session} user={data.user} />
	{:else}
		<OAuthSignInCard {callbackUrl} {form} />
	{/if}
	<p class="hint">
		Provider name <code>custom:kick</code> must match Supabase (Auth → Providers → Custom
		Providers). Set <strong>UserInfo URL</strong> to <code>{userinfoUrl}</code> — must be publicly
		reachable (tunnel for local dev). Without this, sign-in fails with
		<code>missing provider id</code>.
	</p>
</main>
