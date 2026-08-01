<script lang="ts">
	import AudienceSentimentCard from '$lib/components/dashboard/AudienceSentimentCard.svelte';
	import HypeRewardDropCard from '$lib/components/dashboard/HypeRewardDropCard.svelte';
	import HypeStatusCard from '$lib/components/dashboard/HypeStatusCard.svelte';
	import SuggestedActionCard from '$lib/components/dashboard/SuggestedActionCard.svelte';
	import '$lib/components/dashboard/dashboard.css';
	import './overlay-panel.css';
	import { createDefaultConfig, type HypeState } from '$lib/components/dashboard/studio-config';
	import { startOverlaySync } from '$lib/overlay/overlay-sync';
	import type { OverlayPanelId } from '$lib/overlay/panel';
	import {
		defaultOverlayDecayConfig,
		type OverlayDecayConfig,
		type OverlayStatePayload
	} from '$lib/overlay/session';
	import { supabaseBrowser } from '$lib/supabase-browser';
	import { untrack } from 'svelte';

	interface Props {
		userId: string;
		panel: OverlayPanelId;
		initial: OverlayStatePayload;
	}

	let { userId, panel, initial }: Props = $props();

	let hypeState = $state<HypeState>(untrack(() => initial.state));
	let hypeScore = $state(untrack(() => initial.score));
	let decay = $state<OverlayDecayConfig>(
		untrack(() => initial.decay ?? defaultOverlayDecayConfig())
	);

	const levels = $derived.by(() => {
		const base = createDefaultConfig().levels;
		const t = decay.thresholds;
		return {
			...base,
			active: { ...base.active, minScore: t.t1 },
			hyped: { ...base.hyped, minScore: t.t2 },
			feral: { ...base.feral, minScore: t.t3 }
		};
	});

	$effect(() => {
		const uid = userId;
		const seed = initial;
		untrack(() => {
			hypeState = seed.state;
			hypeScore = seed.score;
			decay = seed.decay ?? defaultOverlayDecayConfig();
		});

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
				},
				onDecayChange: (next) => {
					decay = next;
				}
			}
		});

		return () => sync.stop();
	});
</script>

<main class="overlay-panel-root" data-panel={panel}>
	{#if panel === 'hype'}
		<HypeStatusCard score={hypeScore} {hypeState} {levels} />
	{:else if panel === 'sentiment'}
		<AudienceSentimentCard {hypeState} />
	{:else if panel === 'action'}
		<SuggestedActionCard {hypeState} />
	{:else}
		<HypeRewardDropCard {hypeState} />
	{/if}
</main>
