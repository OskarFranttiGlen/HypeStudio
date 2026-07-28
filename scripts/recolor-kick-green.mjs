import { readFileSync, writeFileSync, statSync } from 'node:fs';

let svg = readFileSync('src/lib/assets/logo.svg', 'utf8');

const KICK_GREEN = '53FC18';

function isGreenDominant(hex) {
	const r = parseInt(hex.slice(0, 2), 16);
	const g = parseInt(hex.slice(2, 4), 16);
	const b = parseInt(hex.slice(4, 6), 16);
	// Green-dominant: g notably larger than r and b, and g reasonably bright.
	return g > r + 30 && g > b + 30 && g > 80;
}

const re = /(<path d="[^"]*"\s+fill="#)([0-9A-Fa-f]+)(" transform="translate\([-\d.,]+\)"\/>)/g;

let greenCount = 0;
let whiteCount = 0;
svg = svg.replace(re, (match, pre, fill, post) => {
	const upper = fill.toUpperCase();
	if (isGreenDominant(upper)) {
		greenCount++;
		return `${pre}${KICK_GREEN}${post}`;
	}
	if (upper === 'FFFFFF') {
		whiteCount++;
		// keep white (studio text)
		return match;
	}
	return match;
});

writeFileSync('src/lib/assets/logo.svg', svg);
console.log('green paths -> #53FC18:', greenCount);
console.log('white paths preserved:', whiteCount);
console.log('new size:', statSync('src/lib/assets/logo.svg').size);
