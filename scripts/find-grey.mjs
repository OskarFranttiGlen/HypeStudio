import { readFileSync } from 'node:fs';

const svg = readFileSync('src/lib/assets/logo.svg', 'utf8');
const re =
	/<path d="[^"]*"\s+fill="#([0-9A-Fa-f]+)"\s+transform="translate\(([-\d.]+),([-\d.]+)\)"\/>/g;

const targets = new Set(
	['252424', '393939', '353531', '2B2B2A', '1C231B'].map((s) => s.toUpperCase())
);

let m;
while ((m = re.exec(svg)) !== null) {
	const fill = m[1].toUpperCase();
	if (targets.has(fill)) {
		console.log(`fill=#${fill} translate(${m[2]},${m[3]})`);
	}
}
