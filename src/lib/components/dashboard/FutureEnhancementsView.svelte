<script lang="ts">
	import FutureEnhancementMock from './FutureEnhancementMock.svelte';
	import {
		FUTURE_ENHANCEMENTS,
		FUTURE_ENHANCEMENTS_PITCH,
		type FutureEnhancement
	} from './future-enhancements';

	interface Props {
		items?: readonly FutureEnhancement[];
		pitch?: string;
	}

	let { items = FUTURE_ENHANCEMENTS, pitch = FUTURE_ENHANCEMENTS_PITCH }: Props = $props();
</script>

<section class="dash-card future-enhancements" aria-labelledby="future-enhancements-title">
	<h2 id="future-enhancements-title">Future enhancements</h2>
	<p class="future-enhancements-pitch">{pitch}</p>

	{#if items.length === 0}
		<p class="future-enhancements-empty">Items will appear here soon.</p>
	{:else}
		<ul class="future-enhancements-list">
			{#each items as item (item.id)}
				<li class="future-enhancements-item">
					<div class="future-enhancements-head">
						<item.Icon
							class="future-enhancements-icon"
							size={18}
							strokeWidth={2.25}
							aria-hidden="true"
						/>
						<h3>{item.title}</h3>
					</div>
					<p class="dash-muted">{item.summary}</p>
					{#if item.videoSrc}
						<figure class="future-enhancements-figure">
							<video
								class="future-enhancements-video"
								src={item.videoSrc}
								aria-label={item.videoLabel ?? item.title}
								autoplay
								muted
								loop
								playsinline
								controls
							></video>
						</figure>
					{:else if item.imageSrc}
						<figure class="future-enhancements-figure">
							<img src={item.imageSrc} alt={item.imageAlt ?? item.title} />
						</figure>
					{:else if item.mock}
						<FutureEnhancementMock kind={item.mock} label={item.title} />
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>
