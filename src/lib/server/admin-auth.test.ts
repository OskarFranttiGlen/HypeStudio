import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

const { env } = vi.hoisted(() => ({
	env: { ADMIN_USER_IDS: '' as string | undefined }
}));

vi.mock('$env/dynamic/private', () => ({ env }));

import { getAdminUserIds, isAdminUser } from './admin-auth';

describe('admin auth', () => {
	beforeEach(() => {
		env.ADMIN_USER_IDS = '';
	});

	afterEach(() => {
		env.ADMIN_USER_IDS = '';
	});

	it('returns empty set when ADMIN_USER_IDS is unset', () => {
		expect(getAdminUserIds().size).toBe(0);
		expect(isAdminUser('any-id')).toBe(false);
	});

	it('parses comma-separated allowlist', () => {
		env.ADMIN_USER_IDS = 'uuid-a, uuid-b';
		expect(isAdminUser('uuid-a')).toBe(true);
		expect(isAdminUser('uuid-b')).toBe(true);
		expect(isAdminUser('uuid-c')).toBe(false);
	});
});
