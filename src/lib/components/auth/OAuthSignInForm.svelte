<script lang="ts">
	import { DEFAULT_KICK_OAUTH_SCOPES } from '$lib/kick-oauth';
	import { enhance } from '$app/forms';

	interface OAuthResult {
		ok: boolean;
		error: string | null;
		url: string | null;
	}

	interface Props {
		callbackUrl: string;
		form?: OAuthResult | null | undefined;
		showScope?: boolean;
		compact?: boolean;
	}

	let { callbackUrl, form, showScope = false, compact = false }: Props = $props();
	let scope = $state(DEFAULT_KICK_OAUTH_SCOPES);
	let isSigningIn = $state(false);
</script>

<form
	class:header-sign-in={compact}
	method="POST"
	action="?/signIn"
	use:enhance={() => {
		isSigningIn = true;
		return async ({ update }) => {
			await update();
			isSigningIn = false;
			if (form?.ok && form.url) window.location.href = form.url;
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
