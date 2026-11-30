// Apify data pipeline for Roop.
//   npm run apify:validate             tiny test run of each product scraper (~$0.05 total), prints field coverage
//   npm run apify:catalog              prints the plan and cost estimate; add -- --yes to actually run it
//   npm run apify:guides -- --yes      crawls styling-guide articles (for writing our rules; not republished)
// The token is read from .env (APIFY_TOKEN) and sent as a header, never in URLs or logs.
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import type { Product } from '../server/products.ts';

const TOKEN = process.env.APIFY_TOKEN;
const API = 'https://api.apify.com/v2';
const args = process.argv.slice(2);
const cmd = args[0];
const yes = args.includes('--yes');

// Chosen after a credibility check of Apify Store stats on 30 Nov 2026 (see docs/apify-scrapers.md).
const ACTORS = {
  myntra: 'khadinakbar~myntra-product-scraper', // returns Myntra "specifications" (Shape, Neck, Sleeve…) with enrichDetails
  ajio: 'thirdwatch~ajio-scraper',
  amazon: 'junglee~Amazon-crawler',
  crawler: 'apify~website-content-crawler',
  pinterest: 'epctex~pinterest-scraper', // 4.4k users, ~30k runs/month at 100% success (30 Nov 2026)
} as const;

type Source = 'myntra' | 'ajio' | 'amazon';
type Q = { q: string; category: string; gender: 'Women' | 'Men' };

// Starter catalogue: one query per cut the rules recommend. ~15 products each.
const QUERIES: Q[] = [
  ...[
    ['women a-line kurta', 'kurtas'], ['women anarkali kurta', 'kurtas'], ['women straight kurta', 'kurtas'], ['women angrakha kurta', 'kurtas'],
    ['women flared kurta', 'kurtas'], ['women kurta with jacket', 'kurtas'],
    ['women palazzo', 'ethnicBottoms'], ['women churidar', 'ethnicBottoms'], ['women sharara', 'ethnicBottoms'], ['women straight ethnic pants', 'ethnicBottoms'],
    ['georgette saree', 'sarees'], ['chiffon saree', 'sarees'], ['banarasi saree', 'sarees'],
    ['boat neck saree blouse', 'blouses'], ['sweetheart neck saree blouse', 'blouses'], ['v neck saree blouse', 'blouses'],
    ['a-line lehenga choli', 'lehengas'], ['flared lehenga choli', 'lehengas'],
    ['women wrap top', 'tops'], ['women boat neck top', 'tops'], ['women v neck top', 'tops'], ['women peplum top', 'tops'],
    ['women high rise straight jeans', 'jeans'], ['women bootcut jeans', 'jeans'], ['women wide leg jeans', 'jeans'], ['women mom fit jeans', 'jeans'],
    ['women a-line dress', 'dresses'], ['women wrap dress', 'dresses'], ['women fit and flare dress', 'dresses'],
    ['jhumka earrings', 'earrings'], ['chandbali earrings', 'earrings'], ['drop earrings', 'earrings'], ['stud earrings', 'earrings'],
  ].map(([q, category]) => ({ q, category, gender: 'Women' as const })),
  ...[
    ['men straight kurta', 'menKurtas'], ['men long kurta', 'menKurtas'], ['men nehru jacket', 'nehruJackets'], ['men bandhgala', 'nehruJackets'],
    ['men slim fit shirt', 'shirts'], ['men regular fit shirt', 'shirts'], ['men straight fit trousers', 'trousers'], ['men slim fit jeans', 'trousers'],
  ].map(([q, category]) => ({ q, category, gender: 'Men' as const })),
];

// USD per product, measured in the 30 Nov validation run (Myntra with details: $0.015 for 3; Amazon: $0.015 for 3).
const PRICE: Record<Source, number> = { myntra: 0.005, ajio: 0.003, amazon: 0.005 };

function need(cond: unknown, msg: string): asserts cond {
  if (!cond) { console.error(msg); process.exit(1); }
}

async function api(pathname: string, init?: RequestInit) {
  const res = await fetch(`${API}${pathname}`, { ...init, headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', ...(init?.headers ?? {}) } });
  if (!res.ok) throw new Error(`Apify ${res.status} on ${pathname.split('?')[0]}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

/** Start an actor run, wait for it, return its dataset items and cost. */
async function run(actor: string, input: unknown, label: string): Promise<{ items: any[]; usd: number; status: string; secs: number }> {
  const t0 = Date.now();
  const started = await api(`/acts/${actor}/runs?waitForFinish=60`, { method: 'POST', body: JSON.stringify(input) });
  let r = started.data;
  while (!['SUCCEEDED', 'FAILED', 'ABORTED', 'TIMED-OUT'].includes(r.status)) {
    process.stdout.write(`  …${label} ${r.status}\r`);
    r = (await api(`/actor-runs/${r.id}?waitForFinish=60`)).data;
  }
  const items = r.defaultDatasetId ? await api(`/datasets/${r.defaultDatasetId}/items?clean=true&limit=1000`) : [];
  // Per-product charges are added to the run's cost a moment after it finishes, so read it again.
  await new Promise((ok) => setTimeout(ok, 3000));
  const final = (await api(`/actor-runs/${r.id}`)).data;
  return { items: Array.isArray(items) ? items : [], usd: Number(final.usageTotalUsd ?? r.usageTotalUsd ?? 0), status: r.status, secs: Math.round((Date.now() - t0) / 1000) };
}

// ---------- normalisers: every source becomes the same Product shape ----------
const num = (x: unknown): number | null => {
  if (x == null) return null;
  if (typeof x === 'number') return x;
  if (typeof x === 'object' && x && 'value' in x) return num((x as { value: unknown }).value);
  const m = String(x).replace(/,/g, '').match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
};
const str = (...xs: unknown[]) => { for (const x of xs) if (typeof x === 'string' && x.trim()) return x.trim(); return null; };
const kv = (arr: unknown): Record<string, string> => {
  const out: Record<string, string> = {};
  if (Array.isArray(arr)) for (const e of arr) { const k = str(e?.key, e?.name, e?.label), v = str(e?.value); if (k && v) out[k] = v; }
  else if (arr && typeof arr === 'object') for (const [k, v] of Object.entries(arr)) if (typeof v === 'string' || typeof v === 'number') out[k] = String(v);
  return out;
};

function normalise(source: Source, x: any, q: Q): Product | null {
  if (source === 'myntra') {
    const id = str(String(x.productId ?? ''));
    if (!id) return null;
    return {
      id, source, title: str(x.name, x.productName) ?? '', brand: str(x.brand) ?? '', price: num(x.price), mrp: num(x.mrp),
      // Myntra image URLs are templates: fill in a 540×720 size.
      url: str(x.url) ?? `https://www.myntra.com/${id}`,
      image: str(x.images?.[0], x.image)?.replace('h_($height),q_($qualityPercentage),w_($width)', 'h_720,q_90,w_540') ?? null,
      gender: str(x.gender) ?? q.gender,
      category: q.category, colour: str(x.baseColour, x.primaryColour), specs: kv(x.specifications), rating: num(x.rating),
      ratingCount: num(x.ratingCount), inStock: typeof x.inStock === 'boolean' ? x.inStock : null, query: q.q,
    };
  }
  if (source === 'ajio') {
    const id = str(String(x.productId ?? x.id ?? x.code ?? x.url ?? ''));
    if (!id) return null;
    return {
      id, source, title: str(x.name, x.title, x.productName) ?? '', brand: str(x.brand, x.brandName) ?? '',
      price: num(x.price ?? x.offerPrice ?? x.sellingPrice), mrp: num(x.mrp ?? x.originalPrice ?? x.wasPrice),
      url: str(x.url, x.productUrl) ?? '', image: str(x.image, x.imageUrl, x.images?.[0]), gender: q.gender, category: q.category,
      colour: str(x.colour, x.color), specs: kv(x.attributes ?? x.specifications), rating: num(x.rating), ratingCount: num(x.ratingCount ?? x.reviewCount),
      inStock: typeof x.inStock === 'boolean' ? x.inStock : null, query: q.q,
    };
  }
  const id = str(x.asin);
  if (!id) return null;
  return {
    id, source, title: str(x.title) ?? '', brand: str(x.brand, x.manufacturer) ?? '', price: num(x.price), mrp: num(x.listPrice),
    url: str(x.url) ?? `https://www.amazon.in/dp/${id}`, image: str(x.thumbnailImage, x.highResolutionImages?.[0], x.galleryThumbnails?.[0]),
    gender: q.gender, category: q.category, colour: str(kv(x.attributes)['Colour'], kv(x.productOverview)['Colour'], x.color),
    specs: { ...kv(x.productOverview), ...kv(x.attributes) }, rating: num(x.stars), ratingCount: num(x.reviewsCount),
    inStock: typeof x.inStock === 'boolean' ? x.inStock : null, query: q.q,
  };
}

function inputFor(source: Source, q: Q, n: number) {
  if (source === 'myntra') return { search: q.q, enrichDetails: true, maxItems: n, deepSearch: false, proxyConfiguration: { useApifyProxy: true } };
  if (source === 'ajio') return { queries: [q.q], maxResults: n };
  return { categoryOrProductUrls: [{ url: `https://www.amazon.in/s?k=${encodeURIComponent(q.q)}` }], maxItemsPerStartUrl: n, maxSearchPagesPerStartUrl: 1, scrapeProductDetails: true };
}

const FIELDS: (keyof Product)[] = ['title', 'brand', 'price', 'mrp', 'url', 'image', 'colour', 'rating'];

function coverage(ps: Product[]) {
  const filled = (k: keyof Product) => ps.filter((p) => p[k] != null && p[k] !== '').length;
  const specKeys = new Map<string, number>();
  for (const p of ps) for (const k of Object.keys(p.specs)) specKeys.set(k, (specKeys.get(k) ?? 0) + 1);
  return {
    fields: Object.fromEntries(FIELDS.map((k) => [k, `${filled(k)}/${ps.length}`])),
    specKeys: [...specKeys.entries()].sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, n]) => `${k} (${n})`),
  };
}

const RAW = path.resolve('data/raw'), OUT = path.resolve('data/products'), GUIDES = path.resolve('data/guides');
for (const d of [RAW, OUT, GUIDES]) fs.mkdirSync(d, { recursive: true });

async function validate() {
  const q: Q = { q: 'women a-line kurta', category: 'kurtas', gender: 'Women' };
  const report: Record<string, unknown> = {};
  for (const source of ['myntra', 'ajio', 'amazon'] as Source[]) {
    console.log(`\n▶ ${source} (${ACTORS[source]}): "${q.q}", 3 items`);
    try {
      const r = await run(ACTORS[source], inputFor(source, q, 3), source);
      fs.writeFileSync(path.join(RAW, `validate-${source}.json`), JSON.stringify(r.items, null, 2));
      const ps = r.items.map((x) => normalise(source, x, q)).filter(Boolean) as Product[];
      const cov = coverage(ps);
      report[source] = { status: r.status, items: r.items.length, products: ps.length, usd: r.usd.toFixed(4), secs: r.secs, ...cov };
      console.log(`  ${r.status}: ${ps.length} products in ${r.secs}s, cost $${r.usd.toFixed(4)}`);
      console.log('  fields:', cov.fields);
      console.log('  spec keys:', cov.specKeys.join(', ') || '(none)');
      if (ps[0]) console.log('  sample:', JSON.stringify({ ...ps[0], specs: Object.fromEntries(Object.entries(ps[0].specs).slice(0, 8)) }).slice(0, 600));
    } catch (e) {
      report[source] = { error: (e as Error).message };
      console.log('  ✕', (e as Error).message);
    }
  }
  fs.writeFileSync(path.join(RAW, 'validate-report.json'), JSON.stringify(report, null, 2));
  console.log('\nSaved data/raw/validate-report.json');
}

async function catalog() {
  const sources = (args.find((a) => a.startsWith('--sources='))?.split('=')[1] ?? 'myntra').split(',') as Source[];
  const per = Number(args.find((a) => a.startsWith('--per='))?.split('=')[1] ?? 15);
  const est = sources.reduce((s, src) => s + QUERIES.length * per * PRICE[src], 0);
  console.log(`Plan: ${QUERIES.length} searches × ${per} products × [${sources.join(', ')}] ≈ ${QUERIES.length * per * sources.length} products, est. $${est.toFixed(2)} of Apify credit.`);
  if (!yes) { console.log('Dry run. Re-run with -- --yes to spend it.'); return; }
  const concurrency = Number(args.find((a) => a.startsWith('--concurrency='))?.split('=')[1] ?? 3); // free plan memory allows ~3
  let total = 0;
  for (const source of sources) {
    const all: Product[] = [];
    const failed: string[] = [];
    const queue = [...QUERIES];
    const worker = async () => {
      for (let q = queue.shift(); q; q = queue.shift()) {
        try {
          const r = await run(ACTORS[source], inputFor(source, q, per), `${source}:${q.q}`);
          total += r.usd;
          const ps = r.items.map((x) => normalise(source, x, q)).filter(Boolean) as Product[];
          all.push(...ps);
          console.log(`  ${source} "${q.q}": ${ps.length} products ($${r.usd.toFixed(3)})`);
          if (!ps.length) failed.push(q.q);
        } catch (e) {
          failed.push(q.q);
          console.log(`  ✕ ${source} "${q.q}": ${(e as Error).message}`);
        }
        fs.writeFileSync(path.join(OUT, `${source}.json`), JSON.stringify(all, null, 1)); // save as we go
      }
    };
    await Promise.all(Array.from({ length: concurrency }, worker));
    console.log(`\n${source}: ${all.length} products → data/products/${source}.json${failed.length ? `; empty or failed: ${failed.join(' | ')}` : ''}`);
    console.log('coverage:', coverage(all));
  }
  console.log(`\nTotal Apify cost: $${total.toFixed(2)}`);
}

// Styling-guide articles found in the research (docs/research/01). Used to review our rule table, not republished.
const GUIDE_URLS = [
  'https://lakshita.com/blogs/the-lk-journal/how-to-choose-the-perfect-kurtas-for-every-body-type',
  'https://aramya.in/blogs/everyday-ethnic-by-aramya/kurtis-for-pear-shaped-body',
  'https://www.ndtvshopping.com/fashion/straight-vs-a-line-kurtas-what-actually-flatters-your-body-type-10451404',
  'https://blog.sarojjain.com/posts/choose-style-ethnic-wear-body-type-guide/',
  'https://blog.kalkifashion.com/trendy-necklines-options-for-different-body-types/',
  'https://www.azafashions.com/blog/best-blouse-designs-for-every-body-shape/',
  'https://www.azafashions.com/blog/face-shape-blouse-necklines/',
  'https://getbinks.com/blogs/blog/must-have-blouses-styles',
];

async function guides() {
  console.log(`Plan: crawl ${GUIDE_URLS.length} articles with ${ACTORS.crawler} (cheerio, 1 page each), est. under $0.05.`);
  if (!yes) { console.log('Dry run. Re-run with -- --yes to spend it.'); return; }
  const r = await run(ACTORS.crawler, {
    startUrls: GUIDE_URLS.map((url) => ({ url })), crawlerType: 'cheerio', maxCrawlDepth: 0, maxCrawlPages: GUIDE_URLS.length,
    respectRobotsTxtFile: true, saveMarkdown: true, proxyConfiguration: { useApifyProxy: true },
  }, 'guides');
  for (const it of r.items) {
    const slug = String(it.url).replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '-').slice(0, 80);
    fs.writeFileSync(path.join(GUIDES, `${slug}.md`), `# ${it.metadata?.title ?? it.url}\n\nSource: ${it.url}\n\n${it.markdown ?? it.text ?? ''}`);
  }
  console.log(`${r.status}: ${r.items.length} articles → data/guides/ ($${r.usd.toFixed(4)})`);
}

async function pinsTest() {
  const q = args.find((a) => a.startsWith('--q='))?.split('=')[1] ?? 'pear body shape anarkali outfit';
  console.log(`Pinterest test: "${q}", 6 pins, search only (~$0.01)`);
  const r = await run(ACTORS.pinterest, { search: q, getDetails: false, maxItems: 6, endPage: 1 }, 'pinterest');
  fs.writeFileSync(path.join(RAW, 'validate-pinterest.json'), JSON.stringify(r.items, null, 2));
  console.log(`${r.status}: ${r.items.length} pins in ${r.secs}s, cost $${r.usd.toFixed(4)}`);
  if (r.items[0]) console.log('keys:', Object.keys(r.items[0]).join(', '));
}

need(['validate', 'catalog', 'guides', 'pins-test'].includes(cmd), 'Usage: npm run apify:validate | npm run apify:catalog -- [--sources=myntra,ajio,amazon] [--per=15] [--yes] | npm run apify:guides -- [--yes] | node scripts/apify.ts pins-test [--q=...]');
need(TOKEN, 'Missing APIFY_TOKEN. Copy .env.example to .env and paste your token from console.apify.com → Settings → API & Integrations.');
await ({ validate, catalog, guides, 'pins-test': pinsTest } as Record<string, () => Promise<void>>)[cmd]();
