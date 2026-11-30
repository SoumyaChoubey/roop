// After `vite build`: bundle the catalogue and saved idea boards as static JSON for GitHub Pages.
// Products are slimmed to the fields the matcher and product cards use.
import fs from 'node:fs';
import path from 'node:path';

const out = path.resolve('dist/data');
fs.mkdirSync(out, { recursive: true });

const KEEP = /^(shape|neck|neck style|sleeve length|length|fit|fit type|waist rise|fabrics?|material|style name|hemline|type|pattern|colour)$/i;
const seen = new Set();
const products = [];
for (const f of fs.existsSync('data/products') ? fs.readdirSync('data/products').filter((x) => x.endsWith('.json')) : []) {
  for (const p of JSON.parse(fs.readFileSync(path.join('data/products', f), 'utf8'))) {
    const key = `${p.source}:${p.id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const specs = Object.fromEntries(Object.entries(p.specs ?? {}).filter(([k]) => KEEP.test(k.trim())));
    products.push({ id: p.id, source: p.source, title: p.title, brand: p.brand, price: p.price, mrp: p.mrp, url: p.url, image: p.image, gender: p.gender, category: p.category, colour: p.colour, specs, rating: p.rating, ratingCount: p.ratingCount, inStock: p.inStock });
  }
}
fs.writeFileSync(path.join(out, 'products.json'), JSON.stringify(products));

const ideas = {};
for (const f of fs.existsSync('data/ideas') ? fs.readdirSync('data/ideas').filter((x) => x.endsWith('.json')) : []) {
  const pins = JSON.parse(fs.readFileSync(path.join('data/ideas', f), 'utf8'));
  if (pins.length) ideas[f.replace(/\.json$/, '')] = pins;
}
fs.writeFileSync(path.join(out, 'ideas.json'), JSON.stringify(ideas));

const kb = (f) => Math.round(fs.statSync(path.join(out, f)).size / 1024);
console.log(`static data: ${products.length} products (${kb('products.json')} KB), ${Object.keys(ideas).length} idea boards (${kb('ideas.json')} KB)`);
