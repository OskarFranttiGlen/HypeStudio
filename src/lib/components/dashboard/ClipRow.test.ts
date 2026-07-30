import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ClipRow from './ClipRow.svelte';
import * as clipExport from './clip-export';
import { dashboardMock } from './mock-data';

describe('ClipRow', () => {
	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	it('downloads export payload and shows success label for 2s', async () => {
		vi.useFakeTimers();
		const downloadSpy = vi.spyOn(clipExport, 'downloadClipExport').mockImplementation(() => {});
		const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

		render(ClipRow, { clip: dashboardMock.clips[0] });

		await user.click(screen.getByRole('button', { name: /to CapCut/i }));

		expect(downloadSpy).toHaveBeenCalledOnce();
		expect(downloadSpy.mock.calls[0][0].filename).toBe('hype-clip-c1-capcut.json');
		expect(screen.getByRole('button', { name: /to CapCut/i })).toHaveTextContent(
			'Downloaded for CapCut'
		);

		await vi.advanceTimersByTimeAsync(2000);

		expect(screen.getByRole('button', { name: /to CapCut/i })).toHaveTextContent('CapCut');
	});
});
