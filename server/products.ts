// Product catalogue: normalised products from Apify scrapes in data/products/*.json,
// scored against the person's rules (attributes), palette (colour distance) and budget.
import fs from 'node:fs';
import path from 'node:path';
import { deltaE2000, hexToLab } from '../src/lib/color.ts';
import { colourHex } from './colours.ts';

export type Product = {
  id: string;
  source: string; // myntra | ajio | amazon | shopify:<brand>
  title: string;
  brand: string;
  price: number | null;
  mrp: number | null;
  url: string;
  image: string | null;
  gender: string | null; // Women | Men | Unisex
  category: string; // our ProductCategory
  colour: string | null;
  specs: Record<string, string>;
  rating: number | null;
  ratingCount: number | null;
  inStock: boolean | null;
  query?: string; // the search that found it
};

export type MatchRequest = {
  styling: 'women' | 'men';
  budget: [number, number];
  palette: { best: string[]; avoid: string[]; metals?: string[] };
  groups: { category: string; targets: Record<string, string[]>[]; queries: string[] }[];
  perCategory?: number;
};

const DATA_DIR = path.resolve(process.cwd(), 'data/products');
let cache: { products: Product[]; mtime: number } | null = null;

export function loadProducts(): Product[] {
  if (!fs.existsSync(DATA_DIR)) return [];
  const files = fs.readdirSync(DATA_DIR).filter((f) => f.endsWith('.json'));
  const mtime = Math.max(0, ...files.map((f) => fs.statSync(path.join(DATA_DIR, f)).mtimeMs));
  if (cache && cache.mtime === mtime) return cache.products;
  const seen = new Set<string>();
  const products: Product[] = [];
  for (const f of files) {
    try {
      for (const p of JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf8')) as Product[]) {
        const key = `${p.source}:${p.id}`;
        if (!seen.has(key)) { seen.add(key); products.push(p); }
      }
    } catch (e) {
      console.warn(`Skipping unreadable product file ${f}:`, (e as Error).message);
    }
  }
  cache = { products, mtime };
  return products;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** How well the product's specs (or title) satisfy one tip's attribute targets: 0..1. */
function attributeScore(p: Product, target: Record<string, string[]>): number {
  const keys = Object.keys(target);
  if (!keys.length) return 0;
  let hit = 0;
  const title = norm(p.title);
  for (const k of keys) {
    const specKey = Object.keys(p.specs).find((sk) => norm(sk) === norm(k) || norm(sk).includes(norm(k)));
    const value = specKey ? norm(p.specs[specKey]) : title; // fall back to the title, e.g. "A-Line Kurta"
    if (target[k].some((v) => value.includes(norm(v)))) hit++;
  }
  return hit / keys.length;
}

function colourScore(p: Product, best: string[], avoid: string[]): { score: number; match: string | null } {
  const hex = colourHex(p.colour) ?? colourHex(p.title);
  if (!hex) return { score: 0, match: null };
  const lab = hexToLab(hex);
  const dBest = Math.min(...best.map((h) => deltaE2000(lab, hexToLab(h))));
  const dAvoid = avoid.length ? Math.min(...avoid.map((h) => deltaE2000(lab, hexToLab(h)))) : 99;
  // Close to a best colour (ΔE < 12 is a near match) scores high; close to an avoid colour scores low.
  const score = Math.max(0, 1 - dBest / 25) - (dAvoid < 10 ? 0.6 : 0);
  return { score, match: dBest < 12 ? hex : null };
}

const metalOf = (s: string) => /rose[- ]?gold/.test(s) ? 'rose' : /silver|oxidi[sz]ed|platinum|rhodium|white gold|stainless/.test(s) ? 'silver' : /gold|brass|kundan|copper/.test(s) ? 'gold' : null;

function metalScore(p: Product, metals: string[]): { score: number; match: string | null } {
  const want = metals.map((m) => metalOf(m.toLowerCase())).filter(Boolean);
  const has = metalOf(`${p.title} ${p.colour ?? ''} ${Object.values(p.specs).join(' ')}`.toLowerCase());
  if (!has || !want.length) return { score: 0.3, match: null };
  if (want[0] === has) return { score: 1, match: has };
  return want.includes(has) ? { score: 0.6, match: has } : { score: -0.3, match: null };
}

const genderOk = (p: Product, styling: 'women' | 'men') => {
  if (!p.gender) return true;
  const g = p.gender.toLowerCase();
  return styling === 'women' ? !/^(men|boys)/.test(g) : !/^(women|girls)/.test(g);
};

export function matchProducts(req: MatchRequest) {
  const all = loadProducts();
  const per = req.perCategory ?? 6;
  const out: Record<string, (Product & { score: number; reasons: string[] })[]> = {};
  for (const g of req.groups) {
    const pool = all.filter((p) => p.category === g.category && genderOk(p, req.styling));
    const scored = pool.map((p) => {
      const reasons: string[] = [];
      const attr = g.targets.length ? Math.max(...g.targets.map((t) => attributeScore(p, t))) : 0;
      if (attr >= 0.99) reasons.push('Cut matches your shape');
      else if (attr > 0) reasons.push('Close to the cut that suits you');
      // Jewellery is judged by metal (gold / silver / rose gold), not by fabric colour.
      const jewellery = g.category === 'earrings';
      const c = jewellery ? metalScore(p, req.palette.metals ?? []) : colourScore(p, req.palette.best, req.palette.avoid);
      if (c.match) reasons.push(jewellery ? 'In your best metal' : 'In your colour palette');
      const inBudget = p.price == null || (p.price >= req.budget[0] * 0.8 && p.price <= req.budget[1] * 1.15);
      const rating = p.rating ? (p.rating - 3) / 2 : 0;
      const score = 0.5 * attr + 0.35 * c.score + 0.1 * Math.max(0, rating) + (inBudget ? 0.05 : -0.4) + (p.inStock === false ? -1 : 0);
      return { ...p, score, reasons };
    });
    scored.sort((a, b) => b.score - a.score);
    // Light diversity: at most two products per brand.
    const picked: typeof scored = [];
    const perBrand = new Map<string, number>();
    for (const p of scored) {
      const n = perBrand.get(p.brand) ?? 0;
      if (n >= 2) continue;
      perBrand.set(p.brand, n + 1);
      picked.push(p);
      if (picked.length >= per) break;
    }
    out[g.category] = picked;
  }
  return { total: all.length, byCategory: out };
}
