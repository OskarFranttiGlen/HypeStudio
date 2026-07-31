import js from '@eslint/js';
import ts from 'typescript-eslint';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs['flat/recommended'],
	{
		files: ['**/*.svelte'],
		languageOptions: {
			parserOptions: {
				parser: ts.parser
			}
		},
		rules: {
			'max-lines': ['error', { max: 100, skipBlankLines: true, skipComments: true }]
		}
	},
	{
		files: ['**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parser: ts.parser
		}
	},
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
			globals: { ...globals.browser, ...globals.node, __HYPE_BUILD_SHA__: 'readonly' }
		}
	},
	{
		ignores: [
			'build/',
			'coverage/',
			'.svelte-kit/',
			'.vercel/',
			'node_modules/',
			'supabase/functions/',
			'scripts/',
			'HypeStudio/',
			'src/lib/assets/logo.svg'
		]
	}
);
