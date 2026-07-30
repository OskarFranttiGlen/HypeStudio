<script lang="ts">
	import type { Session, User } from '@supabase/supabase-js';
	import OAuthSignInForm from '$lib/components/auth/OAuthSignInForm.svelte';
	import HeroStreamMockup from './HeroStreamMockup.svelte';

	interface OAuthResult {
		ok: boolean;
		error: string | null;
		url: string | null;
	}

	interface Props {
		session: Session | null;
		user: User | null;
		form?: OAuthResult | null;
		callbackUrl: string;
		authError?: string | null;
		authBypass?: boolean;
	}

	let {
		session,
		user,
		form,
		callbackUrl,
		authError = null,
		authBypass = false
	}: Props = $props();
</script>

<section class="hero">
	<div class="hero-grid">
		<div class="hero-copy">
			<p class="hero-kicker">KICK stream companion</p>
			<h1 class="hero-title">Your chat has a pet now.<br /><span>Put it on stream.</span></h1>
			<p class="hero-sub">
				Hype Studio turns live chat into a reactive overlay character — bottom-right on your scene,
				with analytics on when your stream was most clippable.
			</p>
			{#if authError}
				<div class="alert" role="alert"><strong>Sign-in failed.</strong> {authError}</div>
			{:else if form && !form.ok}
				<div class="alert" role="alert"><strong>Sign-in failed.</strong> {form.error}</div>
			{/if}
			<div class="cta-row">
				{#if session || authBypass}
					<a class="btn primary" href="/dashboard">Go to dashboard →</a>
					{#if session}
						<p class="cta-meta">Signed in as {user?.email ?? user?.id}</p>
					{:else if authBypass}
						<p class="cta-meta">Auth bypass — no Kick sign-in required</p>
					{/if}
				{:else}
					<OAuthSignInForm {callbackUrl} {form} />
					<a class="btn ghost" href="/docs/ARCHITECTURE">How it works</a>
				{/if}
			</div>
		</div>
		<HeroStreamMockup />
	</div>
</section>
