<script lang="ts">
	import { untrack } from 'svelte';
	import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
	import { hydrateStudioConfig } from '$lib/components/dashboard/studio-store.svelte';

	interface Props {
		authBypass: boolean;
		/** When false, reproduces the infinite $effect loop that froze dashboard tabs. */
		untrackHydrate?: boolean;
	}

	let { authBypass, untrackHydrate = true }: Props = $props();

	$effect(() => {
		const bypass = authBypass;
		if (!bypass) return;
		const run = () => hydrateStudioConfig(createDefaultConfig());
		if (untrackHydrate) untrack(run);
		else run();
	});
</script>

<p>hydrate harness</p>
