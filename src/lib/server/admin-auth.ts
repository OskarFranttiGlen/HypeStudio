import { error } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { User } from '@supabase/supabase-js';

export function getAdminUserIds(): Set<string> {
	const raw = env.ADMIN_USER_IDS?.trim();
	if (!raw) return new Set();
	return new Set(
		raw
			.split(',')
			.map((id) => id.trim())
			.filter((id) => id.length > 0)
	);
}

export function isAdminUser(userId: string | undefined): boolean {
	if (!userId) return false;
	return getAdminUserIds().has(userId);
}

export function assertAdminUser(user: User | null): asserts user is User {
	if (!user || !isAdminUser(user.id)) {
		throw error(403, 'Forbidden');
	}
}
