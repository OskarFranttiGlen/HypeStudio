import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ClipRow from './ClipRow.svelte';
import * as clipExport from './clip-export';
import { dashboardMock, type ClipSuggestion } from './mock-data';

const sampleClip = dashboardMock.clips[0] as ClipSuggestion;

describe('ClipRow', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it('downloads export payload and shows success label for 2s', async () => {
		vi.useFakeTimers();
		const downloadSpy = vi.spyOn(clipExport, 'downloadClipExport').mockImplementation(() => {});
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

		render(ClipRow, { clip: sampleClip });

		await user.click(screen.getByRole('button', { name: /for CapCut/i }));

		expect(downloadSpy).toHaveBeenCalledOnce();
		const payload = downloadSpy.mock.calls[0]?.[0];
		expect(payload?.filename).toBe('hype-clip-c1-capcut.json');
		expect(screen.getByRole('button', { name: /for CapCut/i })).toHaveTextContent('Downloaded ✓');

		await vi.advanceTimersByTimeAsync(2000);

		expect(screen.getByRole('button', { name: /for CapCut/i })).toHaveTextContent('CapCut');
	});

	it('opens VOD timestamp link in a new tab when clip has vodUrl', async () => {
		const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
		const user = userEvent.setup();
		const clip: ClipSuggestion = {
			...sampleClip,
			vodUrl: 'https://kick.com/xqc/videos/demo?t=2538'
		};

		render(ClipRow, { clip });

		await user.click(screen.getByRole('button', { name: /Open VOD at 42:18/i }));

		expect(openSpy).toHaveBeenCalledWith(
			'https://kick.com/xqc/videos/demo?t=2538',
			'_blank',
			'noopener,noreferrer'
		);
	});

	it('hides VOD button when clip has no vodUrl', () => {
		render(ClipRow, { clip: { ...sampleClip, vodUrl: null } });

		expect(screen.queryByRole('button', { name: /Open VOD/i })).not.toBeInTheDocument();
	});
});
