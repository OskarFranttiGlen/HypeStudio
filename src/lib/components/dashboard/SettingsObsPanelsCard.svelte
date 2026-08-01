<script lang="ts">
	import { Check, Copy, ExternalLink } from '@lucide/svelte';
	import { env } from '$env/dynamic/public';
	import { buildOverlayPanelUrl, OVERLAY_PANELS, type OverlayPanelId } from '$lib/overlay/panel';
	import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';

	interface Props {
		overlayUserId?: string | null;
	}

	let { overlayUserId = DEV_OVERLAY_USER_ID }: Props = $props();
	let copiedId = $state<OverlayPanelId | null>(null);
	let resetTimer: ReturnType<typeof setTimeout> | undefined;

	const origin = $derived(
		env.PUBLIC_APP_URL?.replace(/\/$/, '') ||
			(typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173')
	);

	function panelUrl(panel: OverlayPanelId): string | null {
		return overlayUserId ? buildOverlayPanelUrl(origin, overlayUserId, panel) : null;
	}

	async function copyPanelUrl(panel: OverlayPanelId): Promise<void> {
		const url = panelUrl(panel);
		if (!url) return;
		await navigator.clipboard.writeText(url);
		copiedId = panel;
		clearTimeout(resetTimer);
		resetTimer = setTimeout(() => (copiedId = null), 2000);
	}
</script>

<section class="dash-card" aria-labelledby="obs-panels-title">
	<h2 id="obs-panels-title">OBS panel URLs</h2>
	<p class="dash-muted">
		Each Overview card as its own transparent browser source — add as many as you want.
	</p>
	{#if overlayUserId}
		<ul class="obs-panel-list">
			{#each OVERLAY_PANELS as panel (panel.id)}
				{@const url = panelUrl(panel.id)}
				<li class="obs-panel-row">
					<div class="obs-panel-meta">
						<strong>{panel.label}</strong>
						<span class="dash-muted"
							>{panel.detail} · {panel.size.width}×{panel.size.height}</span
						>
					</div>
					{#if url}
						<div class="overlay-row">
							<input type="text" readonly value={url} aria-label="{panel.label} URL" />
							<button
								type="button"
								onclick={() => copyPanelUrl(panel.id)}
								aria-label="Copy {panel.label} URL"
							>
								{#if copiedId === panel.id}
									<Check size={14} strokeWidth={2.5} aria-hidden="true" /> Copied
								{:else}
									<Copy size={14} strokeWidth={2.5} aria-hidden="true" /> Copy
								{/if}
							</button>
							<a class="clip-vod-btn" href={url} target="_blank" rel="noreferrer">
								<ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" /> Open
							</a>
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="dash-muted">Sign in to get panel URLs.</p>
	{/if}
</section>
