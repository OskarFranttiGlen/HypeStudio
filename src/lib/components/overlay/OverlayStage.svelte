<script lang="ts">
	import OverlayPet from '$lib/components/overlay/OverlayPet.svelte';
	import './overlay-stage.css';
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import { parseOverlayParamsWithDefaults } from '$lib/overlay/resolve-settings';
	import { startOverlaySync } from '$lib/overlay/overlay-sync';
	import { defaultOverlayDecayConfig, type OverlayStatePayload } from '$lib/overlay/session';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	interface Props {
		userId: string;
		initial: OverlayStatePayload;
	}

	let { userId, initial }: Props = $props();

	const params = $derived(parseOverlayParamsWithDefaults(page.url.searchParams, initial.placement));
	let showHypeBar = $state(false);
	const hypeThresholds = $derived(
		initial.decay?.thresholds ?? defaultOverlayDecayConfig().thresholds
	);

	let hypeState = $state<HypeState>('idle');
	let hypeScore = $state(0);
	let lastUpdateAt = $state<string | null>(null);
	const pets = $derived(initial.pets);
	const debug = $derived(page.url.searchParams.has('debug'));

	onMount(() => {
		showHypeBar = initial.placement.hypeBar;
		hypeState = initial.state;
		hypeScore = initial.score;
		lastUpdateAt = new Date().toISOString();
		console.info('[hype-overlay] build', __HYPE_BUILD_SHA__);

		const sync = startOverlaySync({
			userId,
			initial,
			supabase: supabaseBrowser,
			fetchState: async () => {
				const res = await fetch(`/api/overlay/${userId}`, { cache: 'no-store' });
				if (!res.ok) throw new Error('overlay fetch failed');
				return (await res.json()) as OverlayStatePayload;
			},
			callbacks: {
				onUpdate: (state, score) => {
					hypeState = state;
					hypeScore = score;
					lastUpdateAt = new Date().toISOString();
				},
				onPlacementChange: (placement) => {
					showHypeBar = placement.hypeBar;
				}
			}
		});

		return () => sync.stop();
	});
</script>

<main class="overlay-root" style:background={params.bg ?? 'transparent'}>
	<OverlayPet
		state={hypeState}
		{pets}
		pos={params.pos}
		scale={params.scale}
		opacity={params.opacity}
		{showHypeBar}
		{hypeScore}
		{hypeThresholds}
	/>
	<span class="sr-only">Score {hypeScore}</span>
	{#if debug}
		<p class="overlay-debug" aria-hidden="true">
			build {__HYPE_BUILD_SHA__} · {hypeState} · {Math.round(hypeScore)} · {lastUpdateAt ?? '—'}
		</p>
	{/if}
</main>

<style>
	:global(html),
	:global(body) {
		margin: 0;
		background: transparent !important;
		overflow: hidden;
	}
	:global(.app-shell),
	:global(.app-main) {
		min-height: 0 !important;
		background: transparent !important;
	}
</style>
