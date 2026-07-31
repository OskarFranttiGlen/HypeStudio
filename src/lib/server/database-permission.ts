export interface DatabaseErrorLike {
	message: string;
	code?: string;
}

export function isDatabasePermissionError(error: DatabaseErrorLike | null | undefined): boolean {
	if (!error) return false;
	return error.code === '42501' || /permission denied/i.test(error.message);
}

export function databasePermissionHint(): string {
	return 'Server database access misconfigured — set SUPABASE_SERVICE_ROLE_KEY on Vercel to the Supabase service_role secret (not the anon key).';
}
