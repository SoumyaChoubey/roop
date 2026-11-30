// Idea boards from Pinterest (via Apify), cached on disk and ranked by the person's palette.
// Pins are shown as thumbnails that link back to Pinterest; images belong to their owners.
// For production, switch to the official Pinterest API or embeds (see docs/ideas-and-inspiration.md).
import fs from 'node:fs';
import path from 'node:path';
import { closestKey, rankByPalette, type Pin } from '../src/lib/ideaRank.ts';
export { rankByPalette };
import { fallbacks, slug } from '../src/rules/vibes.ts';

const DIR = path.resolve(process.cwd(), 'data/ideas');
const ACTOR = 'epctex~pinterest-scraper';
const LIVE = process.env.IDEAS_LIVE !== '0';
const DAILY_LIMIT = Number(process.env.IDEAS_DAILY_LIMIT ?? 40); // ≈ $0.60/day at 12 pins × $0.0015
let today = new Date().toDateString(), liveToday = 0;
const inflight = new Map<string, Promise<Pin[]>>();

function normalise(x: any): Pin | null {
  const img = x.images?.['474x'] ?? x.images?.['736x'] ?? x.images?.['236x'];
  if (!img?.url || !x.url) return null;
  return { id: String(x.id ?? x.url), title: String(x.grid_title || x.description || '').slice(0, 120), image: img.url, width: img.width, height: img.height, url: x.url, color: x.dominant_color ?? null };
}

async function fetchLive(query: string): Promise<Pin[]> {
  const token = process.env.APIFY_TOKEN;
  if (!token) throw new Error('No APIFY_TOKEN');
  const res = await fetch(`https://api.apify.com/v2/acts/${ACTOR}/run-sync-get-dataset-items?timeout=120`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ search: query, getDetails: false, maxItems: 12, endPage: 1 }),
  });
  if (!res.ok) throw new Error(`Apify ${res.status}`);
  const items = (await res.json()) as any[];
  return items.map(normalise).filter(Boolean) as Pin[];
}

export function cached(query: string): Pin[] | null {
  const f = path.join(DIR, `${slug(query)}.json`);
  return fs.existsSync(f) ? (JSON.parse(fs.readFileSync(f, 'utf8')) as Pin[]) : null;
}

export function save(query: string, pins: Pin[]) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, `${slug(query)}.json`), JSON.stringify(pins, null, 1));
}

/** Closest cached board by shared garment words (used when live search is off or fails). */
export function similarCached(query: string): Pin[] | null {
  if (!fs.existsSync(DIR)) return null;
  const k = closestKey(query, fs.readdirSync(DIR).filter((x) => x.endsWith('.json')).map((x) => x.replace(/\.json$/, '')));
  if (!k) return null;
  const pins = JSON.parse(fs.readFileSync(path.join(DIR, `${k}.json`), 'utf8')) as Pin[];
  return pins.length ? pins : null;
}

const friendly = (e: string) => (e.includes('402') ? 'Apify credit used up' : e);

export async function getBoard(query: string): Promise<{ pins: Pin[]; source: 'cache' | 'live' | 'similar' | 'none'; error?: string }> {
  const hit = cached(query);
  if (hit) return { pins: hit, source: 'cache' };
  const near = () => similarCached(query);
  if (!LIVE) { const n = near(); return n ? { pins: n, source: 'similar' } : { pins: [], source: 'none', error: 'Live idea search is off (IDEAS_LIVE=0).' }; }
  if (new Date().toDateString() !== today) { today = new Date().toDateString(); liveToday = 0; }
  if (liveToday >= DAILY_LIMIT) { const n = near(); return n ? { pins: n, source: 'similar' } : { pins: [], source: 'none', error: 'Daily idea-search limit reached.' }; }
  if (!inflight.has(query)) {
    liveToday++;
    inflight.set(query, (async () => {
      // Try the exact phrase, then broader ones; never cache an empty board.
      for (const q of fallbacks(query)) {
        const pins = await fetchLive(q);
        if (pins.length) { save(query, pins); return pins; }
      }
      return [];
    })().finally(() => inflight.delete(query)));
  }
  try {
    const pins = await inflight.get(query)!;
    if (pins.length) return { pins, source: 'live' };
    const n = near();
    return n ? { pins: n, source: 'similar', error: 'no exact matches' } : { pins: [], source: 'none' };
  } catch (e) {
    const n = near();
    return n ? { pins: n, source: 'similar', error: friendly((e as Error).message) } : { pins: [], source: 'none', error: friendly((e as Error).message) };
  }
}
