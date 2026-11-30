// One place for data calls. Locally (npm run dev / Render) they go to the server.
// In the static GitHub Pages build (VITE_STATIC=1) there's no server: the catalogue and saved
// idea boards are bundled as JSON, and scoring runs in the browser. No keys ever reach the browser.
import { scoreProducts, type MatchRequest, type Product } from './catalogue.ts';
import { closestKey, rankByPalette, type Pin } from './ideaRank.ts';
import { slug } from '../rules/vibes.ts';

export const STATIC = import.meta.env?.VITE_STATIC === '1';
const BASE = import.meta.env?.BASE_URL ?? '/';

export type Status = { writeUp: boolean; products: number; static?: boolean };
export type Board = { id: string; query: string; pins: (Pin & { inPalette: boolean })[]; source: string; error?: string };

let productsP: Promise<Product[]> | null = null;
let ideasP: Promise<Record<string, Pin[]>> | null = null;
const json = <T,>(url: string) => fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.json() as Promise<T>; });
const staticProducts = () => (productsP ??= json<Product[]>(`${BASE}data/products.json`).catch(() => []));
const staticIdeas = () => (ideasP ??= json<Record<string, Pin[]>>(`${BASE}data/ideas.json`).catch((): Record<string, Pin[]> => ({})));

export async function getStatus(): Promise<Status> {
  if (STATIC) return { writeUp: false, products: (await staticProducts()).length, static: true };
  return json<Status>('/api/status');
}

export async function getProducts(req: MatchRequest) {
  if (STATIC) return scoreProducts(await staticProducts(), req);
  const r = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req) });
  return r.json() as Promise<ReturnType<typeof scoreProducts>>;
}

export async function getIdeas(body: { boards: { id: string; query: string }[]; palette: string[]; avoid: string[] }): Promise<{ boards: Board[] }> {
  if (STATIC) {
    const saved = await staticIdeas();
    const keys = Object.keys(saved);
    return {
      boards: body.boards.map((b) => {
        const exact = saved[slug(b.query)];
        const near = exact ? null : closestKey(b.query, keys);
        const pins = exact ?? (near ? saved[near] : []);
        return { id: b.id, query: b.query, pins: rankByPalette(pins, body.palette, body.avoid), source: exact ? 'cache' : pins.length ? 'similar' : 'none' };
      }),
    };
  }
  const r = await fetch('/api/ideas', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

export async function getWriteUp(payload: unknown, signal: AbortSignal) {
  if (STATIC) throw new Error('not available in the online demo');
  const r = await fetch('/api/write-up', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal });
  if (!r.ok) throw new Error((await r.json()).error);
  return r.json();
}
