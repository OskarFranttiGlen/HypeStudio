<script lang="ts">
	import { DEFAULT_KICK_OAUTH_SCOPES } from '$lib/kick-oauth';
	import { enhance } from '$app/forms';
	import { oauthRedirectTarget } from './oauth-redirect';
	import type { OAuthResult } from './oauth-result';

	interface Props {
		callbackUrl: string;
		form?: OAuthResult | null | undefined;
		showScope?: boolean;
		compact?: boolean;
	}

	let { callbackUrl, showScope = false, compact = false }: Props = $props();
	let scope = $state(DEFAULT_KICK_OAUTH_SCOPES);
	let isSigningIn = $state(false);
</script>

<form
	class={compact ? 'header-sign-in' : undefined}
	method="POST"
	action="?/signIn"
	use:enhance={() => {
		isSigningIn = true;
		return async ({ result, update }) => {
			await update();
			isSigningIn = false;
			const target = oauthRedirectTarget(result);
			if (target) window.location.href = target;
		};
	}}
>
	{#if showScope}
		<label for="scope">Scopes (space-separated)</label>
		<input id="scope" name="scope" type="text" bind:value={scope} />
	{:else}
		<input type="hidden" name="scope" value={scope} />
	{/if}
	<input type="hidden" name="redirectTo" value={callbackUrl} />
	<button
		type="submit"
		class={compact ? 'nav-cta' : showScope ? undefined : 'btn primary'}
		disabled={isSigningIn}
	>
		{isSigningIn ? 'Redirecting…' : compact ? 'Sign in' : 'Sign in with Kick'}
	</button>
</form>
