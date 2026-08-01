<script lang="ts">
	import SuggestedActionIcon from './SuggestedActionIcon.svelte';
	import { suggestedActionForState, type SuggestedAction } from './suggested-action';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
		action?: SuggestedAction;
	}

	let { hypeState, action }: Props = $props();

	const data = $derived(action ?? suggestedActionForState(hypeState));
</script>

<section class="dash-card suggested-action" aria-labelledby="suggested-action-title">
	<div class="suggested-action-head">
		<p class="dash-eyebrow">{data.eyebrow}</p>
		<p class="suggested-action-hint">{data.hint}</p>
	</div>

	<div class="suggested-action-insight">
		<span class="suggested-action-insight-icon">
			<SuggestedActionIcon id={data.insightIcon} size={16} />
		</span>
		<div>
			<p class="suggested-action-insight-label">{data.insightLabel}</p>
			<h2 id="suggested-action-title">{data.insight}</h2>
		</div>
	</div>

	<ul class="suggested-action-list" aria-label="Suggested actions">
		{#each data.actions as item, index (item.id)}
			<li class={index === 0 ? 'suggested-action-item is-primary' : 'suggested-action-item'}>
				<span class="suggested-action-item-icon">
					<SuggestedActionIcon id={item.icon} />
				</span>
				<span class="suggested-action-item-copy">
					<strong>{item.title}</strong>
					<span>{item.detail}</span>
				</span>
			</li>
		{/each}
	</ul>
</section>
