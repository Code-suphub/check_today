#!/usr/bin/env node
/*
  批量生成 SVG 图标
  - 扫描 config/calculator_categories.json
  - 为每个分类与计算器生成 /images/icons/<id>.svg
  - 主题配色：#F472B6/#A855F7/#3B82F6 渐变
*/
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CONFIG = path.join(ROOT, 'config', 'calculator_categories.json');
const OUT_DIR = path.join(ROOT, 'images', 'icons');

function ensureDir(p){ if(!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true }); }

function readJson(file){ return JSON.parse(fs.readFileSync(file,'utf8')); }

function collectIds(node, out){
  if(Array.isArray(node)){ node.forEach(n=>collectIds(n,out)); return; }
  if(node && typeof node === 'object'){
    if(node.id) out.add(String(node.id));
    if(Array.isArray(node.calculators)) node.calculators.forEach(c=>{ if(c && c.id) out.add(String(c.id)); collectIds(c, out); });
    if(Array.isArray(node.categories)) collectIds(node.categories, out);
  }
}

function hashColorIndex(str){
  let h=0; for(let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i)) >>> 0; return h%3; // 0..2
}

function buildSvg(id){
  const palettes = [
    ['#F472B6','#A855F7'],
    ['#A855F7','#3B82F6'],
    ['#3B82F6','#F472B6']
  ];
  const [c1,c2] = palettes[hashColorIndex(id)];
  const label = id.split('-').map(s=>s[0]).join('').slice(0,3).toUpperCase();
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
  </defs>
  <rect x="6" y="6" width="52" height="52" rx="16" fill="url(#g)"/>
  <rect x="10" y="10" width="44" height="44" rx="14" fill="rgba(255,255,255,0.18)"/>
  <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="18" fill="#ffffff">${label}</text>
</svg>`;
}

function main(){
  ensureDir(OUT_DIR);
  const data = readJson(CONFIG);
  const ids = new Set();
  collectIds(data, ids);
  let created = 0;
  ids.forEach(id=>{
    const file = path.join(OUT_DIR, `${id}.svg`);
    if(!fs.existsSync(file)){
      fs.writeFileSync(file, buildSvg(id), 'utf8');
      created++;
    }
  });
  console.log(`Generated ${created} icons into ${OUT_DIR}`);
}

if(require.main === module){
  main();
} 