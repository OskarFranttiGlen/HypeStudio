export interface DatabaseErrorLike {
	message: string;
	code?: string;
}

export function isDatabasePermissionError(error: DatabaseErrorLike | null | undefined): boolean {
	if (!error) return false;
	return error.code === '42501' || /permission denied/i.test(error.message);
}

export function databasePermissionHint(): string {
	return 'Database role grants missing — run Supabase migration 0009_table_grants.sql (or supabase db push). Also verify SUPABASE_SERVICE_ROLE_KEY is the service_role secret.';
}
