// Product catalogue on the server: loads data/products/*.json; scoring lives in src/lib/catalogue.ts.
import fs from 'node:fs';
import path from 'node:path';
import { scoreProducts, type MatchRequest, type Product } from '../src/lib/catalogue.ts';
export type { MatchRequest, Product };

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

export const matchProducts = (req: MatchRequest) => scoreProducts(loadProducts(), req);
