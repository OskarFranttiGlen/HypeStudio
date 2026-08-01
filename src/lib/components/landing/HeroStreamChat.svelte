<script lang="ts">
	import { onMount, tick } from 'svelte';
	import {
		createInitialChatMessages,
		LANDING_DEMO_CHAT_INTERVAL_MS,
		nextChatTemplateIndex,
		pushDemoChatMessage,
		type DemoChatMessage
	} from './hero-stream-chat';

	let messages = $state<DemoChatMessage[]>(createInitialChatMessages(6));
	let templateIndex = $state(6);
	let sequence = $state(6);
	let latestId = $state<string | null>(null);
	let chatViewport = $state<HTMLDivElement | null>(null);
	let liveCount = $state(847);

	async function scrollChatToBottom(): Promise<void> {
		await tick();
		if (!chatViewport) return;
		chatViewport.scrollTop = chatViewport.scrollHeight;
	}

	onMount(() => {
		latestId = messages.at(-1)?.id ?? null;
		void scrollChatToBottom();

		const chatTimer = setInterval(() => {
			sequence += 1;
			templateIndex = nextChatTemplateIndex(templateIndex);
			messages = pushDemoChatMessage(messages, templateIndex, sequence);
			latestId = messages.at(-1)?.id ?? null;
			liveCount += Math.floor(Math.random() * 4) + 1;
			void scrollChatToBottom();
		}, LANDING_DEMO_CHAT_INTERVAL_MS);

		return () => clearInterval(chatTimer);
	});
</script>

<aside class="stream-chat-panel" aria-label="Sample chat">
	<header class="stream-chat-head">
		<span class="stream-chat-title">Chat</span>
		<span class="stream-chat-live">{liveCount.toLocaleString()} online</span>
	</header>
	<div class="stream-chat-viewport" bind:this={chatViewport}>
		<ul class="stream-chat-feed">
			{#each messages as message (message.id)}
				<li class="stream-chat-line" data-new={message.id === latestId}>
					{#if message.badge}
						<span class="chat-badge" data-badge={message.badge}>{message.badge}</span>
					{/if}
					<span class="chat-user" style:color={message.color}>{message.username}</span>
					<span class="chat-text">{message.text}</span>
				</li>
			{/each}
		</ul>
	</div>
	<div class="stream-chat-compose" aria-hidden="true">
		<span>Send a message</span>
	</div>
</aside>
