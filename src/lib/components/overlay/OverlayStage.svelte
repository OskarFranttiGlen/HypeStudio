<script lang="ts">
	import OverlayPet from '$lib/components/overlay/OverlayPet.svelte';
	import './overlay-stage.css';
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import { parseOverlayParamsWithDefaults } from '$lib/overlay/resolve-settings';
	import { startOverlaySync } from '$lib/overlay/overlay-sync';
	import {
		defaultOverlayDecayConfig,
		type OverlayDecayConfig,
		type OverlayStatePayload
	} from '$lib/overlay/session';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import { untrack } from 'svelte';
	import { page } from '$app/state';

	interface Props {
		userId: string;
		initial: OverlayStatePayload;
	}

	let { userId, initial }: Props = $props();

	const params = $derived(parseOverlayParamsWithDefaults(page.url.searchParams, initial.placement));
	let showHypeBar = $state(untrack(() => initial.placement.hypeBar));
	let decay = $state<OverlayDecayConfig>(
		untrack(() => initial.decay ?? defaultOverlayDecayConfig())
	);
	const hypeThresholds = $derived(decay.thresholds);

	let hypeState = $state<HypeState>(untrack(() => initial.state));
	let hypeScore = $state(untrack(() => initial.score));
	let lastUpdateAt = $state<string | null>(null);
	const pets = $derived(initial.pets);
	const debug = $derived(page.url.searchParams.has('debug'));

	$effect(() => {
		const uid = userId;
		const seed = initial;

		untrack(() => {
			hypeState = seed.state;
			hypeScore = seed.score;
			showHypeBar = seed.placement.hypeBar;
			decay = seed.decay ?? defaultOverlayDecayConfig();
			lastUpdateAt = new Date().toISOString();
		});
		console.info('[hype-overlay] build', __HYPE_BUILD_SHA__);

		const sync = startOverlaySync({
			userId: uid,
			initial: seed,
			supabase: supabaseBrowser,
			fetchState: async () => {
				const res = await fetch(`/api/overlay/${uid}`, { cache: 'no-store' });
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
				},
				onDecayChange: (next) => {
					decay = next;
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
