<script lang="ts">
	import type { SentimentItem } from './mock-data';

	interface Props {
		sentiments: SentimentItem[];
	}

	let { sentiments }: Props = $props();
</script>

<section class="dash-card">
	<h2>Chat insights</h2>
	{#if sentiments.length === 0}
		<p class="dash-muted">No chat insights yet this session.</p>
	{:else}
		<ul class="sentiment-list">
			{#each sentiments as item (item.id)}
				<li class="sentiment-item">
					<span class="sentiment-time">{item.time}</span>
					<div>
						{#if item.suggestedAction}
							<p class="sentiment-action">
								<strong>Try:</strong>
								{item.suggestedAction}
							</p>
						{/if}
						<p class="dash-muted">{item.summary}</p>
						<div class="topic-row">
							{#each item.topics as topic (topic)}
								<span class="topic">{topic}</span>
							{/each}
						</div>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.sentiment-action {
		margin: 0 0 0.35rem;
		font-size: 0.95rem;
		line-height: 1.4;
	}
</style>
