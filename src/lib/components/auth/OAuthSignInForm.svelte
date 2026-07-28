<script lang="ts">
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
	}

	let { callbackUrl, form, showScope = false }: Props = $props();
	let scope = $state('user:read channel:read chat:read');
	let isSigningIn = $state(false);
</script>

<form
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
	{/if}
	<input type="hidden" name="redirectTo" value={callbackUrl} />
	<button type="submit" class={showScope ? undefined : 'btn primary'} disabled={isSigningIn}>
		{isSigningIn ? 'Redirecting…' : 'Sign in with Kick'}
	</button>
</form>
