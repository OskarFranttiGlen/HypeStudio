<script lang="ts">
	import type { ClipSuggestion } from './mock-data';

	interface Props {
		clips: ClipSuggestion[];
	}

	let { clips }: Props = $props();

	function handleVodClick(event: MouseEvent): void {
		event.preventDefault();
	}
</script>

<section class="dash-card">
	<h2>Clip suggestions</h2>
	<ul class="clip-list">
		{#each clips as clip (clip.id)}
			<li class="clip-item">
				<span class="clip-time">{clip.minuteLabel}</span>
				<div>
					<p class="dash-muted">{clip.summary}</p>
					<span class="clip-score">Score {clip.clipScore}</span>
				</div>
				<button type="button" class="clip-btn" onclick={handleVodClick}>Open VOD</button>
			</li>
		{/each}
	</ul>
</section>
