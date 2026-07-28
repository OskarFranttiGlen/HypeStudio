<script lang="ts">
	import OAuthSignInForm from './OAuthSignInForm.svelte';

	interface OAuthResult {
		ok: boolean;
		error: string | null;
		url: string | null;
	}

	interface Props {
		callbackUrl: string;
		form?: OAuthResult | null;
	}

	let { callbackUrl, form }: Props = $props();
</script>

<section class="card">
	<h2>Not signed in</h2>
	<p class="muted">Click below to start the Kick OAuth flow via your Supabase custom provider.</p>
	<OAuthSignInForm {callbackUrl} {form} showScope />
</section>
