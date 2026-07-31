export function assertServiceRoleKey(key: string): void {
	const parts = key.split('.');
	if (parts.length < 2) {
		throw new Error('SUPABASE_SERVICE_ROLE_KEY is not a valid JWT.');
	}
	const payload = JSON.parse(Buffer.from(parts[1] ?? '', 'base64url').toString('utf8')) as {
		role?: string;
	};
	if (payload.role !== 'service_role') {
		throw new Error(
			'SUPABASE_SERVICE_ROLE_KEY must be the Supabase service_role secret (not the anon key).'
		);
	}
}
