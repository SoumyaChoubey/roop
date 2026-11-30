// Idea-board helpers shared by the server and the static (GitHub Pages) build.
import { deltaE2000, hexToLab, chroma } from './color.ts';
import { slug } from '../rules/vibes.ts';

export type Pin = { id: string; title: string; image: string; width: number; height: number; url: string; color: string | null };

const STOP = new Set(['look', 'outfit', 'women', 'men', 'and', 'with']);
/** Key of the closest saved board by shared garment words (≥ 2), or null. */
export function closestKey(query: string, keys: string[]): string | null {
  const want = new Set(slug(query).split('-').filter((w) => !STOP.has(w)));
  let best: { k: string; n: number } | null = null;
  for (const k of keys) {
    const n = k.split('-').filter((w) => want.has(w)).length;
    if (n >= 2 && (!best || n > best.n)) best = { k, n };
  }
  return best?.k ?? null;
}

/** Pins whose dominant colour is close to the palette float up; near-white/grey backgrounds are neutral. */
export function rankByPalette(pins: Pin[], palette: string[], avoid: string[] = []): (Pin & { inPalette: boolean })[] {
  const labs = palette.map(hexToLab), avoidLabs = avoid.map(hexToLab);
  return pins
    .map((p, i) => {
      if (!p.color || !/^#[0-9a-f]{6}$/i.test(p.color)) return { p, s: -i * 0.01, inPalette: false };
      const lab = hexToLab(p.color);
      if (chroma(lab) < 12) return { p, s: -i * 0.01, inPalette: false }; // backgrounds, not the outfit
      const d = Math.min(...labs.map((l) => deltaE2000(lab, l)));
      const dAvoid = avoidLabs.length ? Math.min(...avoidLabs.map((l) => deltaE2000(lab, l))) : 99;
      return { p, s: (d < 15 ? 1 : d < 25 ? 0.4 : -0.2) - (dAvoid < 12 ? 0.8 : 0) - i * 0.01, inPalette: d < 15 };
    })
    .sort((a, b) => b.s - a.s)
    .map(({ p, inPalette }) => ({ ...p, inPalette }));
}
