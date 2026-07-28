import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	{
		rules: {
			'svelte/no-at-html-tags': 'off',
			'svelte/no-navigation-without-resolve': 'off',
			// False-positives on SvelteKit page props (status, message, data, form) in runes mode.
			'svelte/valid-prop-names-in-kit-pages': 'off'
		}
	},
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		}
	},
	{
		ignores: [
			'build/',
			'.svelte-kit/',
			'node_modules/',
			'supabase/functions/',
			'scripts/',
			'src/lib/assets/logo.svg'
		]
	}
);
