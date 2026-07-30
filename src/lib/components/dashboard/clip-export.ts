export type ClipEditor = 'capcut' | 'premiere' | 'davinci';

export interface ClipExportInput {
	id: string;
	minuteLabel: string;
	timestamp: string;
	clipScore: number;
	summary: string;
}

export interface ClipExportPayload {
	filename: string;
	mimeType: string;
	content: string;
	successLabel: string;
}

const EDITOR_LABELS: Record<ClipEditor, string> = {
	capcut: 'CapCut',
	premiere: 'Premiere',
	davinci: 'DaVinci'
};

const CLIP_DURATION_SECONDS = 30;

function padTime(value: string): string {
	return value.padStart(2, '0');
}

function toEdlTimecode(timestamp: string): string {
	const parts = timestamp.split(':');
	const seconds = padTime(parts.pop() ?? '0');
	const minutes = padTime(parts.pop() ?? '0');
	const hours = padTime(parts.pop() ?? '0');
	return `${hours}:${minutes}:${seconds}:00`;
}

function addSecondsToTimecode(timecode: string, seconds: number): string {
	const [hours, minutes, secs] = timecode.split(':').map((part) => Number(part));
	const total = hours * 3600 + minutes * 60 + secs + seconds;
	const nextHours = Math.floor(total / 3600);
	const nextMinutes = Math.floor((total % 3600) / 60);
	const nextSeconds = total % 60;
	return `${padTime(String(nextHours))}:${padTime(String(nextMinutes))}:${padTime(String(nextSeconds))}:00`;
}

function buildCapcutJson(clip: ClipExportInput): string {
	return JSON.stringify(
		{
			source: 'hype-studio',
			editor: 'capcut',
			clip: {
				id: clip.id,
				timestamp: clip.timestamp,
				score: clip.clipScore,
				summary: clip.summary
			}
		},
		null,
		2
	);
}

function buildEdl(editor: ClipEditor, clip: ClipExportInput): string {
	const start = toEdlTimecode(clip.timestamp);
	const end = addSecondsToTimecode(start, CLIP_DURATION_SECONDS);
	const label = EDITOR_LABELS[editor];

	return [
		`TITLE: Hype Studio Clip Export (${label})`,
		'FCM: NON-DROP FRAME',
		'',
		`001  AX       AA/V  C        ${start} ${end} ${start} ${end}`,
		`* SCORE: ${clip.clipScore}`,
		`* ${clip.summary}`,
		''
	].join('\n');
}

export function buildClipExportPayload(
	editor: ClipEditor,
	clip: ClipExportInput
): ClipExportPayload {
	const label = EDITOR_LABELS[editor];

	if (editor === 'capcut') {
		return {
			filename: `hype-clip-${clip.id}-capcut.json`,
			mimeType: 'application/json',
			content: buildCapcutJson(clip),
			successLabel: `Downloaded for ${label}`
		};
	}

	const extension = editor === 'premiere' ? 'premiere' : 'davinci';

	return {
		filename: `hype-clip-${clip.id}-${extension}.edl`,
		mimeType: 'text/plain',
		content: buildEdl(editor, clip),
		successLabel: `Downloaded for ${label}`
	};
}

export function downloadClipExport(payload: ClipExportPayload): void {
	const blob = new Blob([payload.content], { type: payload.mimeType });
	const url = URL.createObjectURL(blob);
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = payload.filename;
	anchor.click();
	URL.revokeObjectURL(url);
}
