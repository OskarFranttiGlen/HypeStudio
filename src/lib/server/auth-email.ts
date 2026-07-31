export interface EmailCollectionUser {
	email?: string | null;
	email_confirmed_at?: string | null;
}

export function needsEmailCollection(user: EmailCollectionUser): boolean {
	return !user.email || !user.email_confirmed_at;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmailInput(raw: string): string | null {
	const email = raw.trim().toLowerCase();
	if (!email || !EMAIL_PATTERN.test(email)) return null;
	return email;
}
