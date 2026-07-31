import { describe, expect, it } from 'vitest';
import { assertServiceRoleKey } from './service-role-key';

describe('assertServiceRoleKey', () => {
	it('accepts a service_role JWT', () => {
		const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
		const payload = Buffer.from(JSON.stringify({ role: 'service_role' })).toString('base64url');
		expect(() => assertServiceRoleKey(`${header}.${payload}.sig`)).not.toThrow();
	});

	it('rejects anon key misconfigured as service role', () => {
		const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
		const payload = Buffer.from(JSON.stringify({ role: 'anon' })).toString('base64url');
		expect(() => assertServiceRoleKey(`${header}.${payload}.sig`)).toThrow(/service_role/);
	});
});
