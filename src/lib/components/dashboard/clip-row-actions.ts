import { buildClipExportPayload, downloadClipExport, type ClipEditor } from './clip-export';
import type { ClipSuggestion } from './mock-data';

export function exportClipToEditor(clip: ClipSuggestion, editor: ClipEditor): string {
	const payload = buildClipExportPayload(editor, clip);
	downloadClipExport(payload);
	return payload.successLabel;
}

export function openClipVod(clip: ClipSuggestion): void {
	if (!clip.vodUrl) return;
	window.open(clip.vodUrl, '_blank', 'noopener,noreferrer');
}
