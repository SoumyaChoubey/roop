// A rule tip. `query` is the search phrase (colour is added from the palette at search time).
// `match` uses Myntra's own specification labels, so scraped products can be scored directly.
export type Tip = {
  label: string;
  why?: string;
  query?: string;
  match?: Record<string, string[]>;
};

export type ProductCategory =
  | 'tops' | 'jeans' | 'trousers' | 'dresses' | 'kurtas' | 'ethnicBottoms' | 'sarees' | 'blouses' | 'lehengas'
  | 'shirts' | 'tshirts' | 'menKurtas' | 'nehruJackets' | 'blazers' | 'earrings' | 'eyewear';

export type AdviceGroup = {
  id: string;
  title: string;
  section: 'face' | 'western' | 'indian';
  great: Tip[];
  skip: Tip[];
  note?: string;
  category?: ProductCategory;
};

export const t = (label: string, why?: string, query?: string, match?: Record<string, string[]>): Tip => ({ label, why, query, match });
