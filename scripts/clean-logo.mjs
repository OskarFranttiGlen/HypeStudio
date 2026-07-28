import { readFileSync, writeFileSync, statSync } from 'node:fs';

let svg = readFileSync('src/lib/assets/logo.svg', 'utf8');

svg = svg.replace(
	/<svg version="1.1" xmlns="http:\/\/www.w3.org\/2000\/svg" width="2400" height="1309">/,
	'<svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 2400 1309" width="2400" height="1309">'
);

const emptyPathRe = /<path d="" fill="#(?:FFFFFF|80FF80)" transform="translate\(0,0\)"\/>\n?/g;
svg = svg.replace(emptyPathRe, '');

writeFileSync('src/lib/assets/logo.svg', svg);
console.log('new size:', statSync('src/lib/assets/logo.svg').size);
