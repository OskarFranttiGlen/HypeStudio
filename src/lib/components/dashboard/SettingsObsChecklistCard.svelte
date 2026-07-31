<script lang="ts">
	import { Check, Circle } from '@lucide/svelte';
	import { buildObsSetupChecklist } from './obs-setup-checklist';

	interface Props {
		urlCopied?: boolean;
		hasOverlayUrl?: boolean;
	}

	let { urlCopied = false, hasOverlayUrl = false }: Props = $props();

	const items = $derived(buildObsSetupChecklist({ urlCopied, hasOverlayUrl }));
</script>

<section class="dash-card">
	<h2>OBS setup checklist</h2>
	<p class="dash-muted">Quick steps for a reliable Browser Source.</p>
	<ul class="obs-checklist" aria-label="OBS setup checklist">
		{#each items as item (item.id)}
			<li class="obs-checklist-item" data-complete={item.complete} aria-label={item.title}>
				<span class="obs-checklist-marker" aria-hidden="true">
					{#if item.complete}
						<Check size={14} strokeWidth={2.5} />
					{:else}
						<Circle size={14} strokeWidth={2} />
					{/if}
				</span>
				<div class="obs-checklist-copy">
					<strong>{item.title}</strong>
					<p class="dash-muted">{item.detail}</p>
				</div>
			</li>
		{/each}
	</ul>
</section>
