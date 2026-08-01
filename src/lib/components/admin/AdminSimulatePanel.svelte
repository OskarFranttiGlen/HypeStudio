<script lang="ts">
	import './admin-simulate-panel.css';
	import AdminSimulateControls from './AdminSimulateControls.svelte';
	import AdminSimulatePreview from './AdminSimulatePreview.svelte';
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import { scoreForHypeState } from '$lib/hype-engine/score-for-state';
	import type { AdminSimulateTarget } from '$lib/server/admin-targets';
	import {
		fetchAdminTargets,
		postSimulateHype,
		type SimulateHypeResult
	} from './admin-simulate-panel';
	import { onMount } from 'svelte';

	interface Props {
		targets: AdminSimulateTarget[];
	}

	let { targets: initialTargets }: Props = $props();

	let targets = $state<AdminSimulateTarget[]>([]);
	let query = $state('');
	let selectedId = $state('');
	let hypeState = $state<HypeState>('hyped');
	let busy = $state(false);
	let loadingTargets = $state(true);
	let loadError = $state<string | null>(null);
	let result = $state<SimulateHypeResult | null>(null);

	const filtered = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return targets;
		return targets.filter(
			(target) =>
				target.username.toLowerCase().includes(q) || target.authUserId.toLowerCase().includes(q)
		);
	});

	const effectiveSelectedId = $derived(selectedId || filtered[0]?.authUserId || '');
	const previewState = $derived(
		result?.ok && result.state ? (result.state as HypeState) : hypeState
	);
	const previewScore = $derived(
		result?.ok && typeof result.score === 'number' ? result.score : scoreForHypeState(previewState)
	);

	onMount(() => {
		void (async () => {
			const { targets: fresh, error: fetchError } = await fetchAdminTargets();
			targets = fresh.length > 0 ? fresh : initialTargets;
			loadError = fetchError;
			loadingTargets = false;
		})();
	});

	async function simulate(state: HypeState = hypeState): Promise<void> {
		if (!effectiveSelectedId || busy) return;
		hypeState = state;
		busy = true;
		result = null;
		try {
			result = await postSimulateHype(effectiveSelectedId, state);
		} catch {
			result = { ok: false, error: 'request_failed' };
		} finally {
			busy = false;
		}
	}
</script>

<div class="admin-simulate-layout">
	<AdminSimulateControls
		{targets}
		{filtered}
		{query}
		selectedId={effectiveSelectedId}
		loading={loadingTargets}
		error={loadError}
		{hypeState}
		{busy}
		{result}
		onQueryChange={(value) => {
			query = value;
		}}
		onSelect={(authUserId) => {
			selectedId = authUserId;
		}}
		onSimulate={(state) => void simulate(state)}
	/>
	<AdminSimulatePreview hypeState={previewState} score={previewScore} />
</div>
