import { readFileSync, writeFileSync, statSync } from 'node:fs';

let svg = readFileSync('src/lib/assets/logo.svg', 'utf8');

const KICK_GREEN = '53FC18';
const STUDIO_X_MIN = 1200;
const STUDIO_X_MAX = 2000;

function isGreenDominant(hex) {
	const r = parseInt(hex.slice(0, 2), 16);
	const g = parseInt(hex.slice(2, 4), 16);
	const b = parseInt(hex.slice(4, 6), 16);
	return g > r + 30 && g > b + 30 && g > 80;
}

const re =
	/(<path d="[^"]*"\s+fill="#)([0-9A-Fa-f]+)(" transform="translate\(([-\d.]+),([-\d.]+)\)"\/>)/g;

let count = 0;
svg = svg.replace(re, (match, pre, fill, post, _xStr, _yStr) => {
	const upper = fill.toUpperCase();
	// Only touch paths in the studio text x-range.
	const x = parseFloat(_xStr);
	if (x >= STUDIO_X_MIN && x <= STUDIO_X_MAX && !isGreenDominant(upper) && upper !== 'FFFFFF') {
		count++;
		return `${pre}FFFFFF${post}`;
	}
	return match;
});

writeFileSync('src/lib/assets/logo.svg', svg);
console.log('whitened remaining non-green paths in studio range:', count);
console.log('new size:', statSync('src/lib/assets/logo.svg').size);
