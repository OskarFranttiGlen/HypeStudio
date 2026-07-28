<script lang="ts">
	import type { Session, User } from '@supabase/supabase-js';
	import logo from '$lib/assets/logo.svg';
	import OAuthSignInForm from '$lib/components/auth/OAuthSignInForm.svelte';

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
	}

	let { session, user, form, callbackUrl }: Props = $props();
	const states = [
		{ name: 'idle', emoji: '😴', description: 'Low activity' },
		{ name: 'active', emoji: '👋', description: 'Normal chat' },
		{ name: 'hyped', emoji: '😎', description: 'High engagement' },
		{ name: 'feral', emoji: '🔥', description: 'Peak hype' }
	];
</script>

<section class="hero">
	<img class="hero-logo" src={logo} alt="Hype Studio" width="2400" height="1309" />
	<h1 class="hero-title">Real-time stream companion<br /><span>for KICK streamers.</span></h1>
	<p class="hero-sub">
		Turn chaotic chat activity into a living visual character on-stream — and get pinpoint analytics
		on when your stream was most clippable.
	</p>
	{#if form && !form.ok}
		<div class="alert" role="alert"><strong>Sign-in failed.</strong> {form.error}</div>
	{/if}
	<div class="cta-row">
		{#if session}
			<a class="btn primary" href="/test">Go to dashboard →</a>
			<p class="cta-meta">Signed in as {user?.email ?? user?.id}</p>
		{:else}
			<OAuthSignInForm {callbackUrl} {form} />
			<a class="btn ghost" href="/docs/ARCHITECTURE">How it works</a>
		{/if}
	</div>
	<ul class="states" aria-label="Hype Pet states">
		{#each states as state (state.name)}
			<li class="state-chip" data-state={state.name}>
				<span class="state-emoji">{state.emoji}</span>
				<span class="state-label">{state.name}</span>
				<span class="state-desc">{state.description}</span>
			</li>
		{/each}
	</ul>
</section>
