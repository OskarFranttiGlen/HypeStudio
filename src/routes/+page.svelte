<script lang="ts">
	import { page } from '$app/state';
	import LandingFeatures from '$lib/components/landing/LandingFeatures.svelte';
	import LandingFooter from '$lib/components/landing/LandingFooter.svelte';
	import LandingHeader from '$lib/components/landing/LandingHeader.svelte';
	import LandingHero from '$lib/components/landing/LandingHero.svelte';
	import '$lib/components/landing/landing.css';

	let { data, form } = $props();
	const callbackUrl = $derived(`${page.url.origin}/auth/callback`);
</script>

<svelte:head>
	<title>Hype Studio — Real-time stream companion for KICK</title>
	<meta
		name="description"
		content="Turn chaotic chat activity into a living visual character on-stream, with pinpoint analytics on when your stream was most clippable."
	/>
	<meta property="og:title" content="Hype Studio" />
	<meta property="og:description" content="Real-time stream companion for KICK streamers." />
</svelte:head>

<div class="landing-page">
	<LandingHeader isSignedIn={Boolean(data.session)} />
	<main>
		<LandingHero session={data.session} user={data.user} {form} {callbackUrl} />
		<LandingFeatures />
	</main>
	<LandingFooter />
</div>
