<script lang="ts">
	import OverlayPet from '$lib/components/overlay/OverlayPet.svelte';
	import type { HypeState } from '$lib/components/dashboard/studio-config';
	import { parseOverlayParams } from '$lib/overlay/params';
	import {
		OVERLAY_BROADCAST_CHANNEL,
		type OverlayBroadcastMessage,
		type OverlayStatePayload
	} from '$lib/overlay/session';
	import { onMount } from 'svelte';
	import { page } from '$app/state';

	interface Props {
		userId: string;
		initial: OverlayStatePayload;
	}

	let { userId, initial }: Props = $props();

	const params = $derived(parseOverlayParams(page.url.searchParams));

	let hypeState = $state<HypeState>('idle');
	let hypeScore = $state(0);

	onMount(() => {
		hypeState = initial.state;
		hypeScore = initial.score;

		const channel = new BroadcastChannel(OVERLAY_BROADCAST_CHANNEL);
		channel.onmessage = (event: MessageEvent<OverlayBroadcastMessage>) => {
			const msg = event.data;
			if (!msg || msg.type !== 'hype' || msg.userId !== userId) return;
			hypeState = msg.state;
			hypeScore = msg.score;
		};

		const poll = window.setInterval(async () => {
			try {
				const res = await fetch(`/api/overlay/${userId}`, { cache: 'no-store' });
				if (!res.ok) return;
				const data = (await res.json()) as OverlayStatePayload;
				if (data.preview) return;
				hypeState = data.state;
				hypeScore = data.score;
			} catch {
				/* keep last known state during disconnect */
			}
		}, 2500);

		return () => {
			channel.close();
			window.clearInterval(poll);
		};
	});
</script>

<main class="overlay-root" style:background={params.bg ?? 'transparent'}>
	<OverlayPet state={hypeState} pos={params.pos} scale={params.scale} opacity={params.opacity} />
	<span class="sr-only">Score {hypeScore}</span>
</main>

<style>
	:global(html),
	:global(body) {
		margin: 0;
		background: transparent !important;
		overflow: hidden;
	}
	:global(.app-shell),
	:global(.app-main) {
		min-height: 0 !important;
		background: transparent !important;
	}
	.overlay-root {
		position: relative;
		width: 100vw;
		height: 100vh;
		overflow: hidden;
		background: transparent;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		border: 0;
	}
</style>
