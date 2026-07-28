import { readFileSync } from 'node:fs';

const svg = readFileSync('src/lib/assets/logo.svg', 'utf8');

// Match paths with decimal-capable translate. Attributes can be in any order; here d-first then fill then transform.
const re =
	/<path d="([^"]*)"\s+fill="#([0-9A-Fa-f]+)"\s+transform="translate\(([-\d.]+),([-\d.]+)\)"\/>/g;

const paths = [];
let m;
while ((m = re.exec(svg)) !== null) {
	const fill = m[2].toUpperCase();
	const x = parseFloat(m[3]);
	const y = parseFloat(m[4]);
	paths.push({ fill, x, y, raw: m[0] });
}

console.log('matched paths:', paths.length, '/ total paths:', (svg.match(/<path/g) || []).length);

function lum(hex) {
	const r = parseInt(hex.slice(0, 2), 16);
	const g = parseInt(hex.slice(2, 4), 16);
	const b = parseInt(hex.slice(4, 6), 16);
	return r + g + b;
}

const dark = paths.filter((p) => lum(p.fill) < 90);
console.log('dark paths:', dark.length);
dark.sort((a, b) => a.x - b.x);
for (const p of dark) {
	console.log(`fill=#${p.fill} lum=${lum(p.fill)} translate(${p.x},${p.y})`);
}
