import { describe, expect, it } from 'vitest';
import { needsEmailCollection, normalizeEmailInput } from './auth-email';

describe('needsEmailCollection', () => {
	it('returns true when email is missing', () => {
		expect(needsEmailCollection({})).toBe(true);
	});

	it('returns true when email is unconfirmed', () => {
		expect(needsEmailCollection({ email: 'a@b.com', email_confirmed_at: null })).toBe(true);
	});

	it('returns false when email is confirmed', () => {
		expect(
			needsEmailCollection({ email: 'a@b.com', email_confirmed_at: '2026-01-01T00:00:00Z' })
		).toBe(false);
	});
});

describe('normalizeEmailInput', () => {
	it('returns null for invalid email', () => {
		expect(normalizeEmailInput('not-an-email')).toBeNull();
	});

	it('trims and lowercases valid email', () => {
		expect(normalizeEmailInput('  Streamer@Example.COM ')).toBe('streamer@example.com');
	});
});
