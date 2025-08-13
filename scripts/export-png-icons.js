#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'images', 'icons');
const OUT_DIR = path.join(ROOT, 'images', 'icons', 'png');

const SOURCES = [
  'tab-calculators.svg',
  'tab-calculators-selected.svg',
  'tab-history.svg',
  'tab-history-selected.svg',
  'tab-settings.svg',
  'tab-settings-selected.svg'
];

function ensureDir(p){ if(!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); }

async function exportOne(name){
  const src = path.join(SRC_DIR, name);
  const base = name.replace(/\.svg$/i, '');
  const out = path.join(OUT_DIR, `${base}.png`);
  await sharp(src)
    .resize(81, 81, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 0 } })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(out);
  console.log('Exported', `${base}.png`);
}

async function main(){
  ensureDir(OUT_DIR);
  for(const f of SOURCES){
    try{ await exportOne(f); } catch(e){ console.error('Fail', f, e.message); }
  }
}

main(); 