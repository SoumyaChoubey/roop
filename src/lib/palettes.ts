// India-tuned palette grid: depth x undertone. A first draft for Indian consultants to review.
// Western 12-season systems push most Indian skin into "deep autumn"; a depth x undertone grid
// (with contrast as a modifier) gives more useful variety. The season name is only a label.
import type { Contrast, Depth, Undertone } from './skin';

export type Swatch = { name: string; hex: string };
export type Palette = {
  id: string;
  name: string;
  depth: Depth;
  undertone: 'warm' | 'neutral' | 'cool';
  season: string; // closest Western season, for people who know the system
  summary: string;
  best: Swatch[];
  neutrals: Swatch[];
  avoid: Swatch[];
  metals: string[];
  lips: string;
};

const s = (name: string, hex: string): Swatch => ({ name, hex });

export const PALETTES: Palette[] = [
  {
    id: 'light-warm', name: 'Light & Warm', depth: 'light', undertone: 'warm', season: 'Light Spring',
    summary: 'Fresh, clear, sunny colours. Think mango, peach and spring leaves.',
    best: [s('Peach', '#F4A582'), s('Coral', '#F27059'), s('Mango', '#F6B042'), s('Warm pink', '#F08A8A'), s('Aqua', '#5CC6C0'), s('Leaf green', '#8CC152'), s('Light turquoise', '#7FD6D1'), s('Butter yellow', '#F7DD7A')],
    neutrals: [s('Ivory', '#FBF5E6'), s('Camel', '#C89B67'), s('Warm grey', '#B8AFA4'), s('Light navy', '#3F5C8C')],
    avoid: [s('Black', '#111111'), s('Icy grey', '#D9DEE3'), s('Burgundy', '#6B1E2E'), s('Dusty mauve', '#A88C9A')],
    metals: ['Yellow gold', 'Rose gold'], lips: 'Peach, coral and warm pink',
  },
  {
    id: 'light-neutral', name: 'Light & Soft', depth: 'light', undertone: 'neutral', season: 'Light Summer / Light Spring',
    summary: 'Soft, gentle colours that are neither too golden nor too icy.',
    best: [s('Dusty rose', '#D99AA5'), s('Jade', '#5FAF96'), s('Powder blue', '#9DBCE0'), s('Soft lilac', '#B9A7D6'), s('Watermelon', '#E8667A'), s('Seafoam', '#9ED8C3'), s('Soft teal', '#4E9C9B'), s('Blush', '#F2C4C2')],
    neutrals: [s('Soft white', '#F7F4EE'), s('Taupe', '#A8998A'), s('Dove grey', '#BDB8B2'), s('Soft navy', '#41557A')],
    avoid: [s('Neon orange', '#FF6A00'), s('Black', '#111111'), s('Mustard', '#C99A16'), s('Rust', '#A3471E')],
    metals: ['Rose gold', 'Champagne gold', 'Silver'], lips: 'Rose, soft berry and pink-nude',
  },
  {
    id: 'light-cool', name: 'Light & Cool', depth: 'light', undertone: 'cool', season: 'Light / Cool Summer',
    summary: 'Cool, airy colours with a hint of grey. Think rose, lavender and sea.',
    best: [s('Rose pink', '#E58FB0'), s('Lavender', '#A99BD6'), s('Periwinkle', '#7F8FD8'), s('Raspberry', '#C4386B'), s('Soft teal', '#4A9A9F'), s('Sky blue', '#8CC0EA'), s('Mauve', '#B57BA6'), s('Cool mint', '#A6DCCB')],
    neutrals: [s('Soft white', '#F5F6F8'), s('Cool grey', '#A5A9B0'), s('Rose beige', '#D8C2BC'), s('Navy', '#283A63')],
    avoid: [s('Orange', '#F07A1A'), s('Mustard', '#C99A16'), s('Rust', '#A3471E'), s('Camel', '#C89B67')],
    metals: ['Silver', 'White gold', 'Platinum'], lips: 'Rose, berry and cool pink',
  },
  {
    id: 'medium-warm', name: 'Golden & Warm', depth: 'medium', undertone: 'warm', season: 'Warm / Soft Autumn',
    summary: 'Spice-market colours: haldi, kesar, mehendi and peacock. Rich and earthy.',
    best: [s('Haldi (mustard)', '#D9A21B'), s('Rust', '#B5502A'), s('Terracotta', '#C0603F'), s('Mehendi green', '#6B7A2C'), s('Peacock teal', '#0F7C80'), s('Kesar orange', '#E07B2C'), s('Coral', '#E8684A'), s('Sindoor red', '#C4261D')],
    neutrals: [s('Cream', '#F6EBD4'), s('Camel', '#B98A55'), s('Chocolate', '#5C3A22'), s('Olive', '#6E6A3A')],
    avoid: [s('Icy pastel blue', '#CFE3F5'), s('Stark white', '#FFFFFF'), s('Cool grey', '#9EA3AA'), s('Fuchsia', '#D0198B')],
    metals: ['Yellow gold', 'Antique gold', 'Copper', 'Brass'], lips: 'Brick, terracotta, warm nude and coral',
  },
  {
    id: 'medium-neutral', name: 'Balanced & Rich', depth: 'medium', undertone: 'neutral', season: 'Soft Autumn / Soft Summer',
    summary: 'You can wear both warm and cool colours. Mid-depth, slightly muted shades look best.',
    best: [s('Teal', '#127A7A'), s('Marsala', '#8E3B46'), s('Jade', '#3E9A7A'), s('Dusty rose', '#C27C85'), s('Emerald', '#1D7A4F'), s('Plum', '#6E3B5E'), s('Warm red', '#B8322B'), s('Denim blue', '#4A6E9C')],
    neutrals: [s('Off-white', '#F3EEE4'), s('Taupe', '#9E8E7E'), s('Charcoal', '#3E4045'), s('Navy', '#26355C')],
    avoid: [s('Neon green', '#7CFF2E'), s('Pale yellow', '#FBF1A6'), s('Orange', '#F07A1A'), s('Baby pink', '#F8D3DE')],
    metals: ['Rose gold', 'Yellow gold', 'Silver'], lips: 'Rose-brown, berry and mauve',
  },
  {
    id: 'medium-cool', name: 'Jewel & Cool', depth: 'medium', undertone: 'cool', season: 'Cool Summer / Cool Winter',
    summary: 'Clear jewel tones: rani pink, sapphire and emerald. Avoid golden, earthy shades.',
    best: [s('Rani pink', '#D1196E'), s('Royal blue', '#2747A8'), s('Emerald', '#0F7A55'), s('Plum', '#6B2D63'), s('Berry', '#99244F'), s('Sapphire', '#1D4E89'), s('Cool red', '#C2183A'), s('Amethyst', '#7D4FA3')],
    neutrals: [s('Pure white', '#FFFFFF'), s('Grey', '#8E939B'), s('Navy', '#1F2C55'), s('Charcoal', '#33363C')],
    avoid: [s('Orange', '#F07A1A'), s('Mustard', '#C99A16'), s('Camel', '#C89B67'), s('Olive', '#7A7A3A')],
    metals: ['Silver', 'White gold', 'Oxidised silver'], lips: 'Berry, fuchsia and cool red',
  },
  {
    id: 'deep-warm', name: 'Deep & Warm', depth: 'deep', undertone: 'warm', season: 'Deep Autumn',
    summary: 'Deep, rich, warm colours: maroon, bottle green and burnt orange. Gold glows on you.',
    best: [s('Maroon', '#7A1F2B'), s('Bottle green', '#0F4D3A'), s('Mustard', '#C9941A'), s('Burnt orange', '#C2561C'), s('Deep teal', '#0C5E63'), s('Brick red', '#9E3424'), s('Olive', '#5E6328'), s('Gold', '#C9A13B')],
    neutrals: [s('Cream', '#F3E6CC'), s('Coffee', '#4A3020'), s('Khaki', '#8D7D55'), s('Deep olive', '#3E4024')],
    avoid: [s('Pastel lilac', '#D8C8EE'), s('Baby pink', '#F8D3DE'), s('Icy grey', '#D9DEE3'), s('Washed-out beige', '#E6DCCB')],
    metals: ['Yellow gold', 'Antique gold', 'Copper', 'Bronze'], lips: 'Brick, chocolate, deep coral and wine',
  },
  {
    id: 'deep-neutral', name: 'Deep & Balanced', depth: 'deep', undertone: 'neutral', season: 'Deep Autumn / Deep Winter',
    summary: 'Deep, saturated colours from both sides: wine, emerald, ruby and navy.',
    best: [s('Wine', '#6E1630'), s('Emerald', '#0B6B47'), s('Ruby red', '#A0102A'), s('Deep teal', '#0B5C66'), s('Plum', '#5A2350'), s('Forest green', '#1F4D2B'), s('Ochre', '#C08A1E'), s('Cobalt', '#1E3F99')],
    neutrals: [s('Ivory', '#F6F0E3'), s('Charcoal', '#2F3136'), s('Espresso', '#3B261A'), s('Navy', '#1B2546')],
    avoid: [s('Pastel peach', '#FAD6C3'), s('Pale grey', '#D9DADC'), s('Baby blue', '#CFE3F5'), s('Neon yellow', '#F2FF3A')],
    metals: ['Antique gold', 'Oxidised silver', 'Rose gold'], lips: 'Wine, berry-brown and deep rose',
  },
  {
    id: 'deep-cool', name: 'Deep & Vivid', depth: 'deep', undertone: 'cool', season: 'Deep / Cool Winter',
    summary: 'High-impact, cool, vivid colours: royal blue, fuchsia, emerald and crisp white.',
    best: [s('Royal blue', '#1F3FA8'), s('Fuchsia', '#C8157A'), s('Emerald', '#08704D'), s('Ruby', '#A3102E'), s('Purple', '#5B2A8C'), s('Magenta', '#B01767'), s('Sapphire', '#173F7A'), s('Icy pink', '#F4CFE2')],
    neutrals: [s('Pure white', '#FFFFFF'), s('Black', '#111111'), s('Charcoal', '#2C2E33'), s('Navy', '#18224A')],
    avoid: [s('Orange', '#F07A1A'), s('Mustard', '#C99A16'), s('Khaki', '#A0956A'), s('Dull beige', '#D6C8AE')],
    metals: ['Silver', 'Platinum', 'Oxidised silver'], lips: 'Berry, plum, fuchsia and blue-red',
  },
];

export const paletteFor = (depth: Depth, undertone: Undertone) => {
  const u = undertone === 'olive' ? 'neutral' : undertone;
  return PALETTES.find((p) => p.depth === depth && p.undertone === u)!;
};

/** The computed palette plus its neighbours, for the virtual drape. */
export function drapeCandidates(depth: Depth, undertone: Undertone): Palette[] {
  const main = paletteFor(depth, undertone);
  const others = PALETTES.filter((p) => p.depth === depth && p.id !== main.id);
  return [main, ...others];
}

export function contrastTip(c: Contrast): string {
  if (c === 'high') return 'You have high contrast between your hair and skin. Bold pairings (dark with light, or a crisp white next to a deep colour) look striking on you.';
  if (c === 'low') return 'Your hair and skin are close in depth. Tone-on-tone outfits and blended colours look more harmonious on you than stark black-and-white.';
  return 'You have medium contrast. Pair a mid-depth colour with a lighter or darker one, and avoid extreme black-and-white combinations.';
}
