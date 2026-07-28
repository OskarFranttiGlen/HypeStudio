import { readFileSync, writeFileSync, statSync } from 'node:fs';

let svg = readFileSync('src/lib/assets/logo.svg', 'utf8');

function lum(hex) {
	const r = parseInt(hex.slice(0, 2), 16);
	const g = parseInt(hex.slice(2, 4), 16);
	const b = parseInt(hex.slice(4, 6), 16);
	return r + g + b;
}

const re = /(<path d="[^"]*"\s+fill="#)([0-9A-Fa-f]+)(" transform="translate\([-\d.,]+\)"\/>)/g;

let count = 0;
svg = svg.replace(re, (match, pre, fill, post) => {
	if (lum(fill.toUpperCase()) < 90) {
		count++;
		return `${pre}FFFFFF${post}`;
	}
	return match;
});

writeFileSync('src/lib/assets/logo.svg', svg);
console.log('replaced dark paths -> white:', count);
console.log('new size:', statSync('src/lib/assets/logo.svg').size);
