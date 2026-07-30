import { describe, expect, it } from 'vitest';
import { buildClipExportPayload, type ClipExportInput } from './clip-export';

const sampleClip: ClipExportInput = {
	id: 'c1',
	minuteLabel: '42:18',
	timestamp: '0:42:18',
	clipScore: 96,
	summary: 'Chat erupting after 1v5 clutch in Round 5'
};

describe('buildClipExportPayload', () => {
	it('builds CapCut JSON with clip summary, timestamp, and score', () => {
		const payload = buildClipExportPayload('capcut', sampleClip);

		expect(payload.filename).toBe('hype-clip-c1-capcut.json');
		expect(payload.mimeType).toBe('application/json');
		expect(payload.successLabel).toBe('Downloaded for CapCut');

		const parsed = JSON.parse(payload.content) as {
			source: string;
			editor: string;
			clip: { id: string; timestamp: string; score: number; summary: string };
		};

		expect(parsed.source).toBe('hype-studio');
		expect(parsed.editor).toBe('capcut');
		expect(parsed.clip).toEqual({
			id: 'c1',
			timestamp: '0:42:18',
			score: 96,
			summary: 'Chat erupting after 1v5 clutch in Round 5'
		});
	});

	it('builds Premiere EDL with timecode and clip comment', () => {
		const payload = buildClipExportPayload('premiere', sampleClip);

		expect(payload.filename).toBe('hype-clip-c1-premiere.edl');
		expect(payload.mimeType).toBe('text/plain');
		expect(payload.successLabel).toBe('Downloaded for Premiere');
		expect(payload.content).toContain('TITLE: Hype Studio Clip Export');
		expect(payload.content).toContain('00:42:18:00');
		expect(payload.content).toContain('* SCORE: 96');
		expect(payload.content).toContain('* Chat erupting after 1v5 clutch in Round 5');
	});

	it('builds DaVinci EDL with hour-padded timecode', () => {
		const payload = buildClipExportPayload('davinci', {
			...sampleClip,
			id: 'c2',
			timestamp: '1:08:04',
			clipScore: 88,
			summary: 'Raid wave + sub bombs stacking into feral spike'
		});

		expect(payload.filename).toBe('hype-clip-c2-davinci.edl');
		expect(payload.successLabel).toBe('Downloaded for DaVinci');
		expect(payload.content).toContain('01:08:04:00');
		expect(payload.content).toContain('* SCORE: 88');
	});
});
