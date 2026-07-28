import { readFileSync, writeFileSync, statSync } from 'node:fs';

const logo = readFileSync('src/lib/assets/logo.svg', 'utf8');

// Extract inner content between <svg ...> and </svg>
const inner = logo.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
if (!inner) throw new Error('could not parse svg');
const paths = inner[1].trim();

// H bounding box (determined by rendering crops):
//   x: ~210..450, y: ~470..750
// Square favicon: 280x280, padded to center the H.
const x = 200;
const y = 470;
const size = 280;

const favicon = `<?xml version="1.0" encoding="UTF-8"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${size} ${size}" width="${size}" height="${size}">
${paths}
</svg>
`;

writeFileSync('src/lib/assets/favicon.svg', favicon);
console.log('favicon size:', statSync('src/lib/assets/favicon.svg').size, 'bytes');
