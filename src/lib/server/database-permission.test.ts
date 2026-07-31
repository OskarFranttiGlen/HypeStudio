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

	it('provides a grants setup hint', () => {
		expect(databasePermissionHint()).toMatch(/0009_table_grants/);
	});
});
