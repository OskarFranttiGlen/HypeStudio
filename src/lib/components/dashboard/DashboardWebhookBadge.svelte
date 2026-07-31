<script lang="ts">
	interface Props {
		connected: boolean;
	}

	let { connected }: Props = $props();
</script>

<span
	class="dash-webhook"
	class:dash-webhook--ok={connected}
	title={connected
		? 'Kick chat webhooks subscribed'
		: 'Kick webhooks missing — sign in again after setting portal URL'}
	aria-label={connected ? 'Kick webhooks connected' : 'Kick webhooks not connected'}
>
	{connected ? 'Webhooks ✓' : 'Webhooks ✗'}
</span>
