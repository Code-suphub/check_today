const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const ICONS_DIR = path.join(ROOT, 'images', 'icons');

const shouldSkip = new Set(['folder.svg', 'default.svg']);

function ensureGrainFilter(svg) {
	if (svg.includes('filter id="grain"')) return svg;
	const filterDef = [
		'    <filter id="grain" x="-20%" y="-20%" width="140%" height="140%">',
		'      <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" result="n"/>',
		'      <feColorMatrix in="n" type="saturate" values="0" result="mono"/>',
		'      <feBlend in="SourceGraphic" in2="mono" mode="multiply"/>',
		'    </filter>'
	].join('\n');

	if (svg.includes('<defs>')) {
		return svg.replace('</defs>', `${filterDef}\n  </defs>`);
	}
	if (svg.includes('<defs ')) {
		return svg.replace(/<\/defs>/, `${filterDef}\n  </defs>`);
	}
	// insert new defs after opening <svg ...>
	return svg.replace(/(<svg[^>]*>)/, `$1\n  <defs>\n${filterDef}\n  </defs>`);
}

function ensureGrainOverlay(svg) {
	if (svg.includes('filter="url(#grain)"')) return svg;
	const overlay = '  <rect width="64" height="64" fill="#fff" opacity="0.08" filter="url(#grain)"/>';
	return svg.replace('</svg>', `${overlay}\n</svg>`);
}

function processFile(filePath) {
	let svg = fs.readFileSync(filePath, 'utf8');
	// quick sanity: only target svg files
	if (!svg.trim().startsWith('<?xml') && !svg.includes('<svg')) return;
	svg = ensureGrainFilter(svg);
	svg = ensureGrainOverlay(svg);
	fs.writeFileSync(filePath, svg, 'utf8');
}

function main() {
	const files = fs.readdirSync(ICONS_DIR).filter(f => f.endsWith('.svg'));
	for (const f of files) {
		if (shouldSkip.has(f)) continue;
		const filePath = path.join(ICONS_DIR, f);
		try {
			processFile(filePath);
			console.log('Processed', f);
		} catch (e) {
			console.error('Failed', f, e.message);
		}
	}
}

main(); 