import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '$lib/components/dashboard/studio-config';
import { DEV_OVERLAY_USER_ID } from '$lib/overlay/session';
import { serializeStudioConfig } from '$lib/server/studio-settings';
import { resolveOverlayStateForUser } from './overlay-state';

describe('resolveOverlayStateForUser', () => {
	it('includes custom pet sprites from studio_settings', async () => {
		const config = createDefaultConfig();
		config.levels.active.pet = {
			mode: 'custom',
			defaultSrc: '/pets/active.webp',
			customSrc: 'https://cdn.example/active.png',
			customName: 'active.png'
		};

		const userId = '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6';
		const supabase = {
			from(table: string) {
				if (table === 'studio_settings') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: { config: serializeStudioConfig(config) }
									})
							})
						})
					};
				}
				if (table === 'channels') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () => Promise.resolve({ data: null })
							})
						})
					};
				}
				throw new Error(`unexpected table ${table}`);
			}
		};

		const state = await resolveOverlayStateForUser(supabase as never, userId);
		expect(state?.pets.active.customSrc).toBe('https://cdn.example/active.png');
		expect(state?.placement.corner).toBe('bottom-right');
		expect(state?.live).toBe(false);
	});

	it('returns live hype state when an active session exists', async () => {
		const userId = '8f429a1a-3e28-4fbb-9c12-a1b2c3d4e5f6';
		const sessionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

		const supabase = {
			from(table: string) {
				if (table === 'studio_settings') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () => Promise.resolve({ data: null })
							})
						})
					};
				}
				if (table === 'channels') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () => Promise.resolve({ data: { kick_channel_id: 'channel-1' } })
							})
						})
					};
				}
				if (table === 'sessions') {
					return {
						select: () => ({
							eq: () => ({
								is: () => ({
									order: () => ({
										limit: () => ({
											maybeSingle: () => Promise.resolve({ data: { id: sessionId } })
										})
									})
								})
							})
						})
					};
				}
				if (table === 'hype_states') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: {
											state: 'hyped',
											score: 88,
											updated_at: '2026-01-01T00:00:00.000Z'
										}
									})
							})
						})
					};
				}
				if (table === 'hype_config') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: { window_seconds: 45, t1: 10, t2: 40, t3: 90 }
									})
							})
						})
					};
				}
				throw new Error(`unexpected table ${table}`);
			}
		};

		const state = await resolveOverlayStateForUser(supabase as never, userId);
		expect(state).toMatchObject({
			userId,
			sessionId,
			state: 'hyped',
			score: 88,
			updatedAt: '2026-01-01T00:00:00.000Z',
			decay: {
				windowSeconds: 45,
				thresholds: { t1: 10, t2: 40, t3: 90 }
			},
			live: true,
			preview: false
		});
	});

	it('returns live hype state for the dev overlay user when a session exists', async () => {
		const sessionId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
		const supabase = {
			from(table: string) {
				if (table === 'studio_settings') {
					return {
						select: () => ({
							eq: () => ({ maybeSingle: () => Promise.resolve({ data: null }) })
						})
					};
				}
				if (table === 'channels') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () => Promise.resolve({ data: { kick_channel_id: 'dev-channel' } })
							})
						})
					};
				}
				if (table === 'sessions') {
					return {
						select: () => ({
							eq: () => ({
								is: () => ({
									order: () => ({
										limit: () => ({
											maybeSingle: () => Promise.resolve({ data: { id: sessionId } })
										})
									})
								})
							})
						})
					};
				}
				if (table === 'hype_states') {
					return {
						select: () => ({
							eq: () => ({
								maybeSingle: () =>
									Promise.resolve({
										data: {
											state: 'feral',
											score: 200,
											updated_at: '2026-01-01T00:00:00.000Z',
											simulated_until: null
										}
									})
							})
						})
					};
				}
				if (table === 'hype_config') {
					return {
						select: () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ data: null }) }) })
					};
				}
				throw new Error(`unexpected table ${table}`);
			}
		};

		const state = await resolveOverlayStateForUser(supabase as never, DEV_OVERLAY_USER_ID);
		expect(state).toMatchObject({
			userId: DEV_OVERLAY_USER_ID,
			sessionId,
			state: 'feral',
			score: 200,
			live: true,
			preview: false
		});
	});
});
