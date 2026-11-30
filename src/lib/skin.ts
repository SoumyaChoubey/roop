// Skin depth, undertone and contrast, measured in CIELAB after white-balancing against a
// white reference (an A4 sheet held in frame, or failing that the background).
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { chroma, hueAngle, labToRgb, linearRgbToLab, median, nearestMonk, percentile, rgbToHex, srgbToLinear, type Lab } from './color';
import { maskAt, SEG, type Mask } from './vision';

export type Undertone = 'warm' | 'neutral' | 'cool' | 'olive';
export type Depth = 'light' | 'medium' | 'deep';
export type Contrast = 'low' | 'medium' | 'high';

export type SkinAnalysis = {
  lab: Lab;
  hex: string; // corrected skin colour for display
  monk: { level: number; hex: string };
  depth: Depth;
  hue: number;
  chroma: number;
  photoWarmth: number; // -1 cool .. +1 warm, from the photo alone
  reference: 'paper' | 'background' | 'none';
  hairLab: Lab | null;
  contrast: Contrast;
  warnings: string[];
};

export type QuizAnswers = {
  veins: 'blue' | 'green' | 'both' | null;
  jewellery: 'gold' | 'silver' | 'both' | null;
  sun: 'burn' | 'both' | 'tan' | null;
  white: 'bright' | 'cream' | 'both' | null;
};

export const emptyQuiz: QuizAnswers = { veins: null, jewellery: null, sun: null, white: null };

// Landmarks at the middle of each cheek and the forehead: the most even skin.
const PATCHES = [50, 280, 151, 101, 330];

export function analyseSkin(img: ImageData, lm: NormalizedLandmark[], mask: Mask | null): SkinAnalysis {
  const { width: W, height: H, data } = img;
  const warnings: string[] = [];
  const idx = (x: number, y: number) => (y * W + x) * 4;

  // 1. White reference: the brightest, least-saturated, unclipped background pixels.
  const candidates: [number, number, number, number][] = [];
  const step = 2;
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (mask && maskAt(mask, x, y, W, H) !== SEG.background) continue;
      const i = idx(x, y);
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx >= 250 || mx < 120) continue; // clipped highlight, or too dark to be paper
      if ((mx - mn) / mx > 0.28) continue; // too colourful to be white
      candidates.push([0.2126 * r + 0.7152 * g + 0.0722 * b, r, g, b]);
    }
  }
  candidates.sort((a, b) => b[0] - a[0]);
  const sampled = (W / step) * (H / step);
  const topN = Math.max(20, Math.floor(candidates.length * 0.04));
  const refPx = candidates.slice(0, topN);
  let reference: SkinAnalysis['reference'] = 'none';
  let gain = [1, 1, 1];
  if (refPx.length >= 20) {
    const lin = [1, 2, 3].map((k) => median(refPx.map((p) => srgbToLinear(p[k]))));
    const bright = median(refPx.map((p) => p[0]));
    // A big, bright, near-neutral patch is almost certainly the paper.
    const isPaper = candidates.length > sampled * 0.02 && bright > 175;
    reference = isPaper ? 'paper' : 'background';
    if (isPaper) {
      gain = lin.map((v) => 0.85 / Math.max(v, 1e-4)); // map paper to L* ≈ 94: corrects colour AND exposure
    } else {
      const mean = (lin[0] + lin[1] + lin[2]) / 3;
      gain = lin.map((v) => mean / Math.max(v, 1e-4)); // colour cast only
    }
  }
  if (reference !== 'paper') {
    warnings.push(
      reference === 'background'
        ? 'We couldn\'t find the white paper, so we balanced colour using the background. Undertone is less certain.'
        : 'We couldn\'t find anything white to balance colour against. Hold a white A4 sheet next to your face for a better read.',
    );
  }

  // 2. Sample skin around the cheek and forehead landmarks.
  const faceW = Math.hypot((lm[454].x - lm[234].x) * W, (lm[454].y - lm[234].y) * H);
  const radius = Math.max(3, Math.round(faceW * 0.05));
  const samples: Lab[] = [];
  for (const k of PATCHES) {
    const cx = Math.round(lm[k].x * W), cy = Math.round(lm[k].y * H);
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue;
        const x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        if (mask) {
          const c = maskAt(mask, x, y, W, H);
          if (c !== SEG.faceSkin && c !== SEG.bodySkin) continue;
        }
        const i = idx(x, y);
        const r = Math.min(1, srgbToLinear(data[i]) * gain[0]);
        const g = Math.min(1, srgbToLinear(data[i + 1]) * gain[1]);
        const b = Math.min(1, srgbToLinear(data[i + 2]) * gain[2]);
        samples.push(linearRgbToLab(r, g, b));
      }
    }
  }
  // Drop shine and shadow: keep the middle 10th–90th percentile of lightness.
  const Ls = samples.map((s) => s.L);
  const lo = percentile(Ls, 0.1), hi = percentile(Ls, 0.9);
  const kept = samples.filter((s) => s.L >= lo && s.L <= hi);
  const lab: Lab = { L: median(kept.map((s) => s.L)), a: median(kept.map((s) => s.a)), b: median(kept.map((s) => s.b)) };
  if (kept.length < 50) warnings.push('We could only see a little of your skin. Try a closer, evenly lit photo.');

  const hue = hueAngle(lab), C = chroma(lab);
  // Hue angle separates yellow-leaning (warm/olive) from red-leaning (cool) skin and is
  // more stable under lighting than lightness (Sony "Beyond Skin Tone", ICCV 2023).
  const photoWarmth = Math.max(-1, Math.min(1, (hue - 56) / 9));

  const monk = nearestMonk(lab);
  const depth: Depth = monk.level <= 3 ? 'light' : monk.level <= 6 ? 'medium' : 'deep';

  // 3. Hair, for the contrast between hair and skin.
  let hairLab: Lab | null = null;
  if (mask) {
    const hair: Lab[] = [];
    for (let y = 0; y < H; y += 3) {
      for (let x = 0; x < W; x += 3) {
        if (maskAt(mask, x, y, W, H) !== SEG.hair) continue;
        const i = idx(x, y);
        hair.push(linearRgbToLab(
          Math.min(1, srgbToLinear(data[i]) * gain[0]),
          Math.min(1, srgbToLinear(data[i + 1]) * gain[1]),
          Math.min(1, srgbToLinear(data[i + 2]) * gain[2]),
        ));
      }
    }
    if (hair.length > 30) hairLab = { L: median(hair.map((h) => h.L)), a: median(hair.map((h) => h.a)), b: median(hair.map((h) => h.b)) };
  }
  const diff = hairLab ? Math.abs(lab.L - hairLab.L) : 30;
  const contrast: Contrast = diff > 42 ? 'high' : diff > 24 ? 'medium' : 'low';

  const hex = rgbToHex(labToRgb(lab)); // corrected skin colour, for display

  return { lab, hex, monk: { level: monk.level, hex: monk.hex }, depth, hue, chroma: C, photoWarmth, reference, hairLab, contrast, warnings };
}

/** Quiz answers to a warmth score, -1 (cool) .. +1 (warm). null if unanswered. */
export function quizWarmth(q: QuizAnswers): number | null {
  const vals: number[] = [];
  if (q.veins) vals.push(q.veins === 'green' ? 1 : q.veins === 'blue' ? -1 : 0);
  if (q.jewellery) vals.push(q.jewellery === 'gold' ? 1 : q.jewellery === 'silver' ? -1 : 0);
  if (q.sun) vals.push(q.sun === 'tan' ? 0.6 : q.sun === 'burn' ? -0.8 : 0);
  if (q.white) vals.push(q.white === 'cream' ? 1 : q.white === 'bright' ? -1 : 0);
  return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
}

export function combineUndertone(skin: SkinAnalysis, quiz: QuizAnswers): { undertone: Undertone; warmth: number; certainty: 'good' | 'fair' | 'low' } {
  const q = quizWarmth(quiz);
  const photoWeight = skin.reference === 'paper' ? 0.55 : skin.reference === 'background' ? 0.3 : 0.15;
  const warmth = q === null ? skin.photoWarmth : photoWeight * skin.photoWarmth + (1 - photoWeight) * q;
  let undertone: Undertone = warmth > 0.25 ? 'warm' : warmth < -0.25 ? 'cool' : 'neutral';
  // Olive: yellow-leaning but muted skin, where jewellery and veins don't settle it.
  if (skin.hue > 62 && skin.chroma < 20 && undertone !== 'cool' && (quiz.jewellery === 'both' || quiz.veins === 'both')) undertone = 'olive';
  const agree = q === null ? false : Math.sign(q) === Math.sign(skin.photoWarmth) || Math.abs(q - skin.photoWarmth) < 0.5;
  const certainty = skin.reference === 'paper' && agree ? 'good' : agree || skin.reference === 'paper' ? 'fair' : 'low';
  return { undertone, warmth, certainty };
}
