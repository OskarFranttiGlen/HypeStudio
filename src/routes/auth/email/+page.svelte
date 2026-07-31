<script lang="ts">
	import CollectEmailForm from '$lib/components/auth/CollectEmailForm.svelte';

	let { data, form } = $props();
</script>

<div class="wrap">
	<CollectEmailForm next={data.next} {form} />
</div>

<style>
	.wrap {
		min-height: 100vh;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1.5rem;
		background: var(--kick-bg);
	}
</style>
