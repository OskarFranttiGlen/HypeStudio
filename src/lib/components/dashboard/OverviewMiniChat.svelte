<script lang="ts">
	import DemoStreamChat from './DemoStreamChat.svelte';
	import { demoChatFlowIntervalMs, loopingChatWindow } from './demo-chat-flow';
	import { demoChatForState } from './demo-stream-mock';
	import type { HypeState } from './studio-config';

	interface Props {
		hypeState: HypeState;
	}

	let { hypeState }: Props = $props();

	const MINI_WINDOW = 6;
	let chatTick = $state(1);

	const messages = $derived(
		loopingChatWindow(demoChatForState(hypeState), chatTick, MINI_WINDOW)
	);

	$effect(() => {
		const state = hypeState;
		chatTick = 1;
		const timer = setInterval(() => {
			chatTick += 1;
		}, demoChatFlowIntervalMs(state));
		return () => clearInterval(timer);
	});
</script>

<div class="overview-mini-chat">
	<DemoStreamChat {hypeState} {messages} title="Simulated chat" />
</div>
