<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import capcutLogo from '$lib/assets/editors/capcut-icon.png';
	import davinciLogo from '$lib/assets/editors/davinci-icon.png';
	import premiereLogo from '$lib/assets/editors/premiere-icon.png';
	import { buildClipExportPayload, downloadClipExport, type ClipEditor } from './clip-export';
	import { buildKickVodLink } from '$lib/kick/vod-link';
	import type { ClipSuggestion } from './mock-data';

	interface Props {
		clip: ClipSuggestion;
		vodUrl?: string | null;
		sessionStartedAt?: string | null;
		channelSlug?: string | null;
	}

	let { clip, vodUrl = null, sessionStartedAt = null, channelSlug = null }: Props = $props();

	const editors = [
		{ id: 'capcut', label: 'CapCut', logo: capcutLogo },
		{ id: 'premiere', label: 'Premiere', logo: premiereLogo },
		{ id: 'davinci', label: 'DaVinci', logo: davinciLogo }
	] as const;

	let exportedEditor = $state<ClipEditor | null>(null);
	let exportedLabel = $state<string | null>(null);
	let vodFeedback = $state<string | null>(null);
	let exportTimer: ReturnType<typeof setTimeout> | undefined;
	let vodTimer: ReturnType<typeof setTimeout> | undefined;

	function exportTo(editorId: ClipEditor): void {
		const payload = buildClipExportPayload(editorId, clip);
		downloadClipExport(payload);
		exportedEditor = editorId;
		exportedLabel = payload.successLabel;
		clearTimeout(exportTimer);
		exportTimer = setTimeout(() => {
			exportedEditor = null;
			exportedLabel = null;
		}, 2000);
	}

	async function openVod(): Promise<void> {
		const link = buildKickVodLink({
			vodUrl,
			channelSlug,
			sessionStartedAt,
			minuteLabel: clip.minuteLabel
		});
		window.open(link.url, '_blank', 'noopener,noreferrer');
		if (!link.supportsTimestampParam) {
			await navigator.clipboard.writeText(link.timestampLabel);
			vodFeedback = link.timestampLabel;
			clearTimeout(vodTimer);
			vodTimer = setTimeout(() => (vodFeedback = null), 2000);
		}
	}
</script>

<li class="clip-row">
	<div class="clip-row-main">
		<span class="clip-time">{clip.minuteLabel}</span>
		<div class="clip-row-body">
			<p class="clip-summary">{clip.summary}</p>
			<span class="clip-score">Score {clip.clipScore}</span>
		</div>
	</div>
	<div class="clip-row-actions">
		{#each editors as editor (editor.id)}
			<button
				type="button"
				class="clip-editor-btn"
				onclick={() => exportTo(editor.id)}
				aria-label="Send clip at {clip.minuteLabel} to {editor.label}"
			>
				<img class="clip-editor-logo" src={editor.logo} alt="" width="16" height="16" />
				{exportedEditor === editor.id ? exportedLabel : editor.label}
			</button>
		{/each}
		<button
			type="button"
			class="clip-vod-btn"
			onclick={openVod}
			aria-label="Open VOD at {clip.minuteLabel}"
		>
			<ExternalLink size={13} strokeWidth={2.25} aria-hidden="true" />
			{vodFeedback ? `${vodFeedback} ✓` : 'VOD'}
		</button>
	</div>
</li>
