import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { svelteTesting } from '@testing-library/svelte/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	plugins: [
		tailwindcss(),
		svelteTesting(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ runtime: 'nodejs22.x' })
		})
	],
	ssr: {
		noExternal: ['@lucide/svelte']
	},
	define: {
		__HYPE_BUILD_SHA__: JSON.stringify(process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'dev')
	},
	test: {
		environment: 'jsdom',
		// pretendToBeVisual enables requestAnimationFrame in jsdom (overlay crossfade tests).
		environmentOptions: { jsdom: { pretendToBeVisual: true } },
		setupFiles: ['./tests/setup.ts'],
		include: ['src/**/*.{test,spec}.{ts,js}'],
		clearMocks: true,
		restoreMocks: true,
		coverage: {
			provider: 'v8',
			reporter: ['text', 'html', 'lcov'],
			include: ['src/lib/**/*.ts'],
			exclude: [
				'src/lib/**/*.d.ts',
				'src/lib/**/*.{test,spec}.{ts,js}',
				'src/lib/server/**',
				'src/lib/supabase-browser.ts',
				'src/lib/index.ts'
			],
			thresholds: {
				lines: 80,
				functions: 80,
				branches: 75,
				statements: 80
			}
		}
	}
});
