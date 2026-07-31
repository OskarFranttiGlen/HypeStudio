import { render, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it } from 'vitest';
import ErrorPage from './ErrorPage.svelte';

describe('ErrorPage', () => {
	const originalDev = import.meta.env.DEV;

	afterEach(() => {
		import.meta.env.DEV = originalDev;
	});

	it('shows the message for 404 in production', () => {
		import.meta.env.DEV = false;
		render(ErrorPage, { props: { code: 404, message: 'Custom 404 reason' } });
		expect(screen.getByText('Custom 404 reason')).toBeInTheDocument();
	});

	it('hides sensitive messages for non-404 errors in production', () => {
		import.meta.env.DEV = false;
		render(ErrorPage, {
			props: { code: 500, message: 'database connection string leaked' }
		});
		expect(screen.queryByText('database connection string leaked')).not.toBeInTheDocument();
		expect(screen.getByText('An unexpected error occurred.')).toBeInTheDocument();
	});

	it('shows the message for non-404 errors in dev', () => {
		import.meta.env.DEV = true;
		render(ErrorPage, { props: { code: 500, message: 'stack trace detail' } });
		expect(screen.getByText('stack trace detail')).toBeInTheDocument();
	});
});
