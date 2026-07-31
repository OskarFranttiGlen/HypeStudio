import { describe, expect, it } from 'vitest';
import { databasePermissionHint, isDatabasePermissionError } from './database-permission';

describe('database permission helpers', () => {
	it('detects postgres permission denied errors', () => {
		expect(
			isDatabasePermissionError({
				message: 'permission denied for table channels',
				code: '42501'
			})
		).toBe(true);
	});

	it('provides a service role setup hint', () => {
		expect(databasePermissionHint()).toMatch(/SUPABASE_SERVICE_ROLE_KEY/);
	});
});
