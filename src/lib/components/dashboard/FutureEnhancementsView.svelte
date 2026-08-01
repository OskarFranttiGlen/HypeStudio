<script lang="ts">
	import { FUTURE_ENHANCEMENTS, type FutureEnhancement } from './future-enhancements';

	interface Props {
		items?: readonly FutureEnhancement[];
	}

	let { items = FUTURE_ENHANCEMENTS }: Props = $props();
</script>

<section class="dash-card future-enhancements" aria-labelledby="future-enhancements-title">
	<h2 id="future-enhancements-title">Future enhancements</h2>
	<p class="dash-muted">Ideas on the roadmap — not shipping yet.</p>

	{#if items.length === 0}
		<p class="future-enhancements-empty">Items will appear here soon.</p>
	{:else}
		<ul class="future-enhancements-list">
			{#each items as item (item.id)}
				<li class="future-enhancements-item">
					<h3>{item.title}</h3>
					<p class="dash-muted">{item.summary}</p>
				</li>
			{/each}
		</ul>
	{/if}
</section>
