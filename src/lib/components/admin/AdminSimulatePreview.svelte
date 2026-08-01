<script lang="ts">
	import '$lib/components/dashboard/dashboard.css';
	import HypeRewardDropCard from '$lib/components/dashboard/HypeRewardDropCard.svelte';
	import HypeStatusCard from '$lib/components/dashboard/HypeStatusCard.svelte';
	import OverviewMiniChat from '$lib/components/dashboard/OverviewMiniChat.svelte';
	import SuggestedActionCard from '$lib/components/dashboard/SuggestedActionCard.svelte';
	import { createDefaultConfig, type HypeState } from '$lib/components/dashboard/studio-config';

	interface Props {
		hypeState: HypeState;
		score: number;
	}

	let { hypeState, score }: Props = $props();

	const levels = createDefaultConfig().levels;
</script>

<section class="admin-preview" aria-label="Dashboard preview">
	<p class="admin-muted">
		Same cards as Overview — overlay/OBS follow the live simulate path for this streamer.
	</p>
	<div class="admin-preview-stack">
		<HypeStatusCard {score} {hypeState} {levels} />
		<SuggestedActionCard {hypeState} />
		<HypeRewardDropCard {hypeState} />
		<OverviewMiniChat {hypeState} />
	</div>
</section>
