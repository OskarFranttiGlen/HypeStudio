import { describe, expect, it } from 'vitest';
import { KICK_ROLE_COLORS, kickRoleColor } from './kick-role-colors';

describe('kick-role-colors', () => {
	it('exposes distinct accents for each Kick user type', () => {
		const colors = Object.values(KICK_ROLE_COLORS);
		expect(new Set(colors).size).toBe(colors.length);
		expect(kickRoleColor('moderator')).toBe('#00e701');
		expect(kickRoleColor('vip')).toBe('#00d4ff');
		expect(kickRoleColor('subscriber')).toBe('#c084fc');
	});
});
