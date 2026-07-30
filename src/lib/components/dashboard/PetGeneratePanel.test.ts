import { fireEvent, render, screen, waitFor } from '@testing-library/svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PetGeneratePanel from './PetGeneratePanel.svelte';
import { createDefaultConfig } from './studio-config';
import { studio } from './studio-store.svelte';

const PNG =
	'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('PetGeneratePanel', () => {
	beforeEach(() => {
		studio.config = createDefaultConfig();
		vi.unstubAllGlobals();
	});

	it('calls generate API and applies returned pets', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn().mockResolvedValue(
				new Response(
					JSON.stringify({
						ok: true,
						pets: {
							idle: { dataUrl: PNG, mime: 'image/png' },
							active: { dataUrl: PNG, mime: 'image/png' },
							hyped: { dataUrl: PNG, mime: 'image/png' },
							feral: { dataUrl: PNG, mime: 'image/png' }
						},
						errors: {}
					}),
					{ status: 200 }
				)
			)
		);

		render(PetGeneratePanel);
		await fireEvent.click(screen.getByRole('button', { name: 'Generate pets' }));

		await waitFor(() => {
			expect(studio.config.levels.idle.pet.mode).toBe('custom');
			expect(screen.getByRole('status').textContent).toMatch(/Applied/);
		});
	});
});
