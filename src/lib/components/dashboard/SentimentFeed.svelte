<script lang="ts">
	import type { SentimentItem } from './mock-data';

	interface Props {
		sentiments: SentimentItem[];
	}

	let { sentiments }: Props = $props();
</script>

<section class="dash-card">
	<h2>Sentiment feed</h2>
	{#if sentiments.length === 0}
		<p class="dash-muted">No chat insights yet this session.</p>
	{:else}
		<ul class="sentiment-list">
			{#each sentiments as item (item.id)}
				<li class="sentiment-item">
					<span class="sentiment-time">{item.time}</span>
					<div>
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
