<script lang="ts">
	import { rewardDropViewForState, type RewardDropView } from './hype-reward-drop';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
		view?: RewardDropView;
	}

	let { hypeState, view }: Props = $props();

	const data = $derived(view ?? rewardDropViewForState(hypeState));
	const isLive = $derived(data.phase === 'live' && Boolean(data.code));
</script>

<section
	class={`dash-card hype-reward-drop hype-reward-drop--${data.phase}`}
	aria-labelledby="hype-reward-drop-title"
>
	<p class="dash-eyebrow">{data.eyebrow}</p>
	<h2 id="hype-reward-drop-title">{data.title}</h2>
	<p class="dash-muted hype-reward-drop-detail">{data.detail}</p>
	<div class="hype-reward-drop-slot">
		{#if isLive && data.code}
			<p class="hype-reward-drop-code" aria-label="Drop code">{data.code}</p>
		{:else}
			<p class="hype-reward-drop-code hype-reward-drop-code--locked" aria-label="Drop locked">
				••••••••
			</p>
		{/if}
		<ul class="hype-reward-drop-winners" aria-label="Drop winners">
			<li class="hype-reward-drop-winners-label">Winners</li>
			{#if isLive}
				{#each data.recipients as name (name)}
					<li>{name}</li>
				{/each}
			{:else}
				<li class="hype-reward-drop-winners-wait">Waiting for Hyped</li>
			{/if}
		</ul>
	</div>
</section>
