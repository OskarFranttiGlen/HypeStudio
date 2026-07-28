import { error } from '@sveltejs/kit';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { marked } from 'marked';
import type { PageServerLoad } from './$types';

const DOCS = [
	'ARCHITECTURE',
	'HYPE_ENGINE',
	'OVERLAY_PROTOCOL',
	'SENTIMENT_PIPELINE',
	'KICK_OAUTH',
	'DATABASE',
	'DESIGN_TOKENS',
	'TESTING',
	'ROADMAP'
] as const;

const docsDir = resolve(process.cwd(), 'docs');

export const load: PageServerLoad = async ({ params }) => {
	const slug = params.slug.toUpperCase();
	if (!DOCS.includes(slug as (typeof DOCS)[number])) {
		throw error(404, 'Doc not found');
	}

	let markdown: string;
	try {
		markdown = readFileSync(resolve(docsDir, `${slug}.md`), 'utf-8');
	} catch {
		throw error(404, 'Doc not found');
	}

	const html = await marked.parse(markdown, { breaks: true });
	const title = slug.replace(/_/g, ' ');

	return { title, html };
};
