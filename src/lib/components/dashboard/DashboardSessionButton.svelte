<script lang="ts">
	import { Play, Square } from '@lucide/svelte';
	import { invalidate } from '$app/navigation';
	import { resetDashboardShellCache } from '$lib/dashboard/shell-cache';

	interface Props {
		live: boolean;
	}

	let { live }: Props = $props();

	let busy = $state(false);

	async function toggleSession(): Promise<void> {
		busy = true;
		const path = live ? '/api/sessions/end' : '/api/sessions/start';
		const response = await fetch(path, { method: 'POST' });
		busy = false;
		if (!response.ok) return;
		resetDashboardShellCache();
		await Promise.all([invalidate('dashboard:shell'), invalidate('dashboard:metrics')]);
	}
</script>

<button
	type="button"
	class={`dash-session-btn${live ? ' dash-session-btn--live' : ''}`}
	disabled={busy}
	onclick={toggleSession}
	aria-label={live ? 'End session' : 'Start session'}
>
	{#if live}
		<Square size={12} strokeWidth={2.5} aria-hidden="true" />
		End
	{:else}
		<Play size={12} strokeWidth={2.5} aria-hidden="true" />
		Start
	{/if}
</button>
