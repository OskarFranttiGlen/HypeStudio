<script lang="ts">
	import { webhookBadgeTitle } from '$lib/kick/webhook-setup';

	interface Props {
		connected: boolean;
	}

	let { connected }: Props = $props();

	const title = $derived(webhookBadgeTitle(connected));
</script>

<a
	class={`dash-webhook${connected ? ' dash-webhook--ok' : ''}`}
	href="/dashboard/profile#webhooks"
	{title}
	aria-label={connected
		? 'Kick webhooks connected'
		: 'Kick webhooks not connected — setup steps on Profile'}
>
	{connected ? 'Webhooks ✓' : 'Webhooks ✗'}
</a>
