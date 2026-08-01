<script lang="ts">
	import type { DashboardTabId } from './dashboard-nav';

	interface Props {
		variant?: DashboardTabId;
		embedded?: boolean;
	}

	let { variant = 'overview', embedded = false }: Props = $props();
</script>

<section
	class={`dash-skeleton${!embedded ? ' dash-page' : ''}`}
	aria-busy="true"
	aria-label="Loading {variant}"
>
	{#if variant === 'overview'}
		<div class="overview-monitor">
			<div class="overview-hero">
				<div class="dash-card dash-skel-block">
					<span class="dash-skel-line dash-skel-line--sm"></span>
					<span class="dash-skel-line dash-skel-line--lg"></span>
					<span class="dash-skel-line dash-skel-line--md"></span>
					<span class="dash-skel-bar"></span>
				</div>
				<div class="dash-card dash-skel-pet"></div>
			</div>
			<div class="dash-card dash-skel-block">
				<span class="dash-skel-line dash-skel-line--sm"></span>
				<span class="dash-skel-line dash-skel-line--lg"></span>
				<span class="dash-skel-bar"></span>
			</div>
			<div class="dash-card dash-skel-block">
				<span class="dash-skel-line dash-skel-line--md"></span>
				<span class="dash-skel-bar"></span>
			</div>
			<div class="dash-card dash-skel-block">
				<span class="dash-skel-line dash-skel-line--sm"></span>
				<span class="dash-skel-line dash-skel-line--lg"></span>
			</div>
		</div>
	{:else}
		<div class="dash-skel-stack">
			<span class="dash-skel-line dash-skel-line--title"></span>
			<span class="dash-skel-line dash-skel-line--md"></span>
			<div class="dash-skel-grid">
				{#each [...Array(4).keys()] as i (i)}
					<div class="dash-card dash-skel-tile"></div>
				{/each}
			</div>
		</div>
	{/if}
</section>
