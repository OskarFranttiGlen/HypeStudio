<script lang="ts">
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';

	interface Props {
		targets: AdminSimulateTarget[];
		filtered: AdminSimulateTarget[];
		query: string;
		selectedId: string;
		loading: boolean;
		error?: string | null;
		onQueryChange: (value: string) => void;
		onSelect: (authUserId: string) => void;
	}

	let {
		targets,
		filtered,
		query,
		selectedId,
		loading,
		error = null,
		onQueryChange,
		onSelect
	}: Props = $props();
</script>

<label class="admin-field" for="admin-user-search">Filter</label>
<input
	id="admin-user-search"
	type="search"
	placeholder="Username or auth user id…"
	autocomplete="off"
	value={query}
	disabled={loading}
	oninput={(event) => onQueryChange(event.currentTarget.value)}
/>

{#if loading}
	<p class="admin-muted">Loading streamers…</p>
{:else if error}
	<p class="admin-muted">Could not load streamers: {error}</p>
{:else if targets.length === 0}
	<p class="admin-muted">No auth users found in Supabase.</p>
{:else if filtered.length === 0}
	<p class="admin-muted">No streamers match “{query}”.</p>
{:else}
	<label class="admin-field" for="admin-streamer">Streamer</label>
	<select
		id="admin-streamer"
		aria-label="Streamer"
		value={selectedId}
		size={Math.min(filtered.length, 6)}
		onchange={(event) => onSelect(event.currentTarget.value)}
	>
		{#each filtered as target (target.authUserId)}
			<option value={target.authUserId}>
				{target.username} — {target.activeSessionId ? 'Live session' : 'No active session'}
			</option>
		{/each}
	</select>
{/if}
