<script lang="ts">
	import './admin-simulate-panel.css';
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';

	interface Props {
		targets: AdminSimulateTarget[];
	}

	let { targets }: Props = $props();

	let query = $state('');
	let selected = $state<AdminSimulateTarget | null>(null);
	let message = $state('Pog!');
	let busy = $state(false);
	let result = $state<{ ok: boolean; error?: string; score?: number; state?: string } | null>(null);

	const filtered = $derived(
		targets.filter((target) => {
			const q = query.trim().toLowerCase();
			if (!q) return true;
			return (
				target.username.toLowerCase().includes(q) ||
				target.authUserId.toLowerCase().includes(q) ||
				target.channelId.toLowerCase().includes(q)
			);
		})
	);

	function pickTarget(target: AdminSimulateTarget): void {
		selected = target;
		query = target.username;
		result = null;
	}

	async function simulate(): Promise<void> {
		if (!selected || busy) return;
		busy = true;
		result = null;
		try {
			const response = await fetch('/api/admin/simulate-chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ authUserId: selected.authUserId, content: message })
			});
			result = (await response.json()) as typeof result;
		} catch {
			result = { ok: false, error: 'request_failed' };
		} finally {
			busy = false;
		}
	}
</script>

<section class="admin-card">
	<h2>Simulate chat</h2>

	<label class="admin-field" for="admin-user-search">Streamer</label>
	<input
		id="admin-user-search"
		type="search"
		placeholder="Search by username or id…"
		autocomplete="off"
		bind:value={query}
		onfocus={() => {
			if (selected && query === selected.username) query = '';
		}}
	/>

	{#if filtered.length > 0}
		<ul class="admin-target-list" role="listbox" aria-label="Streamers">
			{#each filtered.slice(0, 8) as target (target.authUserId)}
				<li>
					<button
						type="button"
						class="admin-target"
						class:admin-target--selected={selected?.authUserId === target.authUserId}
						role="option"
						aria-selected={selected?.authUserId === target.authUserId}
						onclick={() => pickTarget(target)}
					>
						<strong>{target.username}</strong>
						<span>{target.activeSessionId ? 'Live session' : 'No session — will start'}</span>
					</button>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="admin-muted">No streamers match your search.</p>
	{/if}

	<label class="admin-field" for="admin-message">Message</label>
	<input id="admin-message" type="text" bind:value={message} maxlength={500} />

	<button type="button" class="admin-submit" disabled={!selected || busy} onclick={simulate}>
		{busy ? 'Simulating…' : 'Simulate'}
	</button>

	{#if result}
		<p class="admin-result" data-ok={result.ok}>
			{#if result.ok}
				Hype updated — score {result.score}, state {result.state}.
			{:else}
				Simulate failed: {result.error ?? 'unknown'}.
			{/if}
		</p>
	{/if}
</section>
