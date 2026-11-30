// Map retailer colour names (Myntra's primaryColour/baseColour, Ajio, Amazon titles) to a hex value,
// so product colours can be compared with the person's palette in CIELAB.
export const COLOUR_NAMES: Record<string, string> = {
  black: '#111111', white: '#FFFFFF', 'off white': '#F3EEE4', cream: '#F6EBD4', beige: '#D9C7A7', ivory: '#FBF5E6',
  grey: '#8E939B', 'grey melange': '#9EA1A6', charcoal: '#33363C', silver: '#C0C0C0',
  navy: '#1F2C55', 'navy blue': '#1F2C55', blue: '#2A5DB0', 'royal blue': '#2747A8', 'blue denim': '#4A6E9C', 'light blue': '#9DBCE0', 'sky blue': '#8CC0EA', turquoise: '#3FC1C9', 'turquoise blue': '#2FB3BE', teal: '#127A7A', 'sea green': '#2E8B57', aqua: '#5CC6C0',
  green: '#2E7D32', 'bottle green': '#0F4D3A', 'olive': '#6E6A3A', 'olive green': '#6E6A3A', 'lime green': '#9BCB3C', 'fluorescent green': '#7CFF2E', mint: '#A6DCCB', 'mint green': '#A6DCCB', emerald: '#0F7A55', 'dark green': '#1F4D2B',
  red: '#C2183A', maroon: '#7A1F2B', burgundy: '#6B1E2E', wine: '#6E1630', rust: '#B5502A', coral: '#E8684A', 'coral red': '#E25A4A', peach: '#F4A582', orange: '#F07A1A', 'burnt orange': '#C2561C', 'tan': '#C19A6B', 'brown': '#6B4423', 'coffee brown': '#4A3020', camel: '#B98A55', 'camel brown': '#B98A55', khaki: '#A0956A', taupe: '#9E8E7E', copper: '#B87333', bronze: '#A97142',
  yellow: '#F2C230', mustard: '#D9A21B', 'mustard yellow': '#D9A21B', gold: '#C9A13B', 'lemon': '#F7E55A',
  pink: '#F08AB0', 'light pink': '#F8D3DE', 'baby pink': '#F8D3DE', 'dusty pink': '#D99AA5', rose: '#D97A93', 'rose gold': '#B76E79', fuchsia: '#D0198B', magenta: '#B01767', 'hot pink': '#E0218A', 'rani pink': '#D1196E', blush: '#F2C4C2',
  purple: '#6B2D8C', lavender: '#B9A7D6', lilac: '#C8A2C8', mauve: '#B57BA6', violet: '#7D4FA3', plum: '#6B2D63', 'magenta pink': '#C2185B',
  multi: '', 'multi-colour': '', 'multicolour': '', 'multicolor': '',
};

export function colourHex(name?: string | null): string | null {
  if (!name) return null;
  const n = name.toLowerCase().trim();
  if (n in COLOUR_NAMES) return COLOUR_NAMES[n] || null;
  // Longest known name contained in the string ("Teal Blue & Gold-Toned" -> teal).
  const hit = Object.keys(COLOUR_NAMES).filter((k) => COLOUR_NAMES[k] && n.includes(k)).sort((a, b) => b.length - a.length)[0];
  return hit ? COLOUR_NAMES[hit] : null;
}
