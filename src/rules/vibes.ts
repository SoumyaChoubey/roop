// Style vibes: personal taste layered on top of what suits the person's shape and colouring.
// The cut stays the one that flatters; the vibe changes colour intensity, embellishment and drama.
export const VIBES = {
  minimal: { label: 'Minimal', q: 'minimal', note: 'Clean lines, solid colours, one good fabric. Let the cut do the work.' },
  classic: { label: 'Classic', q: 'elegant', note: 'Timeless shapes in your best colours, with fine detail rather than loud detail.' },
  bold: { label: 'Bold & glam', q: 'statement', note: 'Go big on colour, embroidery, mirror work and texture, but keep the silhouette that suits your shape so the drama looks intentional.' },
  boho: { label: 'Boho', q: 'boho', note: 'Prints, tassels, oxidised jewellery and relaxed layers, in your palette.' },
  traditional: { label: 'Traditional', q: 'traditional', note: 'Handlooms, zari borders and heritage weaves in the cuts that suit you.' },
  fusion: { label: 'Indo-western', q: 'indo western', note: 'Mix an Indian piece with a Western one: kurta with jeans, saree with a shirt blouse, dhoti pants with a crop top.' },
} as const;
export type Vibe = keyof typeof VIBES;

/** Board search phrase for a cut: vibe words + garment + "outfit" (Pinterest returns looks, not charts). */
export const boardQuery = (vibe: Vibe, garment: string) => `${garment.replace(/^(women|men) /, '')} ${VIBES[vibe].q} look`.replace(/\s+/g, ' ').trim();

/** Broader fallbacks when Pinterest has nothing for the exact phrase: drop words from the front (colour first). */
export const fallbacks = (q: string) => { const w = q.split(' '); return [q, w.slice(1).join(' '), w.slice(1, -1).join(' ')].filter((x, i, a) => x && a.indexOf(x) === i); };

/** Which advice groups get an idea board, in order. */
export const BOARD_GROUPS = ['kurtas', 'sarees', 'lehengas', 'blouses', 'ethnicBottoms', 'dresses', 'tops', 'jeans', 'menKurtas', 'nehruJackets', 'shirts', 'trousers'];

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
