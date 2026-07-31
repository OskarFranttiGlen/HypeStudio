<script lang="ts">
	import HypeStateIcon from './HypeStateIcon.svelte';
	import { type PastSession } from './mock-data';

	interface Props {
		sessions: PastSession[];
	}

	let { sessions }: Props = $props();
</script>

<section class="dash-card">
	<h2>Past sessions</h2>
	{#if sessions.length === 0}
		<p class="dash-muted">Past sessions will show here after you end a stream.</p>
	{:else}
		<ul class="session-list">
			{#each sessions as session (session.id)}
				<li class="session-item">
					<div>
						<strong>{session.title}</strong>
						<p class="dash-muted">
							{session.dateLabel} · {session.duration} · {session.clips} clips
						</p>
					</div>
					<span class="peak">
						<HypeStateIcon state={session.peakState} size={16} />
						{session.peakScore}
					</span>
				</li>
			{/each}
		</ul>
	{/if}
</section>
