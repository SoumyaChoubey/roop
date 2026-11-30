// Body shape: measurements first (reliable), photo as a cross-check (rough, needs fitted clothes).
// Thresholds are simplified from FFIT (Simmons, Istook & Devarajan 2004) and need calibration.
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import type { Mask } from './vision';

export type Styling = 'women' | 'men';
export const WOMEN_SHAPES = ['hourglass', 'pear', 'apple', 'rectangle', 'invertedTriangle'] as const;
export const MEN_SHAPES = ['trapezoid', 'invertedTriangle', 'rectangle', 'triangle', 'oval'] as const;
export type BodyShape = (typeof WOMEN_SHAPES)[number] | (typeof MEN_SHAPES)[number];

export const BODY_LABEL: Record<BodyShape, string> = {
  hourglass: 'Hourglass', pear: 'Pear (triangle)', apple: 'Apple (round)', rectangle: 'Rectangle (straight)',
  invertedTriangle: 'Inverted triangle', trapezoid: 'Trapezoid', triangle: 'Triangle', oval: 'Oval',
};

export type Measurements = {
  unit: 'cm' | 'in';
  height?: number; bust?: number; waist?: number; hip?: number; shoulder?: number;
};

export type PhotoBody = {
  shoulderToHip: number; // front silhouette widths
  waistToHip: number;
  legToTorso: number;
  clothing: 'fitted' | 'loose';
  warnings: string[];
};

export type BodyAnalysis = {
  shape: BodyShape;
  source: 'measurements' | 'photo' | 'self';
  confidence: 'good' | 'fair' | 'low';
  height: 'petite' | 'average' | 'tall' | null;
  legs: 'shorter' | 'balanced' | 'longer' | null;
  photo: PhotoBody | null;
  notes: string[];
};

const toCm = (v: number | undefined, unit: 'cm' | 'in') => (v == null || isNaN(v) ? undefined : unit === 'in' ? v * 2.54 : v);

export function shapeFromMeasurements(m: Measurements, styling: Styling): BodyShape | null {
  const bust = toCm(m.bust, m.unit), waist = toCm(m.waist, m.unit), hip = toCm(m.hip, m.unit);
  if (!bust || !waist || !hip) return null;
  if (styling === 'women') {
    if (waist >= bust * 0.95 || waist >= hip * 0.95) return 'apple';
    if (Math.abs(bust - hip) / hip <= 0.05 && waist <= 0.75 * Math.min(bust, hip)) return 'hourglass';
    if (hip >= bust * 1.05) return 'pear';
    if (bust >= hip * 1.05) return 'invertedTriangle';
    return 'rectangle';
  }
  // Menswear: bust = chest.
  if (waist >= bust * 0.97) return 'oval';
  if (hip >= bust * 1.03) return 'triangle';
  if (bust >= waist * 1.2) return 'invertedTriangle';
  if (bust >= waist * 1.08) return 'trapezoid';
  return 'rectangle';
}

/** Front silhouette widths from pose landmarks + the pose segmentation mask. */
export function analysePhoto(lm: NormalizedLandmark[], mask: Mask, W: number, H: number, clothing: 'fitted' | 'loose'): PhotoBody | null {
  const warnings: string[] = [];
  const vis = (i: number) => (lm[i].visibility ?? 1) > 0.5;
  if (![11, 12, 23, 24].every(vis)) return null;
  if (!vis(27) || !vis(28)) warnings.push('We can\'t see your feet. Stand further back so your whole body is in the frame.');

  const y = (i: number) => lm[i].y * H, x = (i: number) => lm[i].x * W;
  const shY = (y(11) + y(12)) / 2, hipY = (y(23) + y(24)) / 2;
  const cx = (x(11) + x(12) + x(23) + x(24)) / 4;
  const torso = hipY - shY;
  if (torso < H * 0.1) return null;

  // Wrists near the torso make the silhouette wider than the body.
  const torsoHalf = Math.abs(x(11) - x(12)) * 0.6;
  if ([15, 16].some((i) => vis(i) && Math.abs(x(i) - cx) < torsoHalf && y(i) > shY && y(i) < hipY + torso * 0.4))
    warnings.push('Your arms are close to your body. Hold them slightly away from your sides so we can see your outline.');

  const widthAt = (row: number) => {
    const my = Math.min(mask.height - 1, Math.max(0, Math.round((row / H) * mask.height)));
    const mcx = Math.round((cx / W) * mask.width);
    const on = (mx: number) => mask.data[my * mask.width + mx] > 0.5;
    if (!on(mcx)) return 0;
    let l = mcx, r = mcx;
    while (l > 0 && on(l - 1)) l--;
    while (r < mask.width - 1 && on(r + 1)) r++;
    return ((r - l + 1) / mask.width) * W;
  };
  const band = (from: number, to: number, pick: 'min' | 'max') => {
    const vals: number[] = [];
    for (let t = from; t <= to; t += 0.02) vals.push(widthAt(shY + torso * t));
    const valid = vals.filter((v) => v > 0);
    return valid.length ? (pick === 'min' ? Math.min(...valid) : Math.max(...valid)) : 0;
  };
  const shoulder = band(0.04, 0.12, 'max');
  const waist = band(0.5, 0.8, 'min');
  const hip = band(0.95, 1.3, 'max');
  if (!shoulder || !waist || !hip) return null;

  const ankleY = Math.max(y(27), y(28));
  const legToTorso = vis(27) && vis(28) ? (ankleY - hipY) / torso : NaN;
  if (clothing === 'loose') warnings.push('Loose clothing (a kurta, saree or oversized top) hides your waist, so we only used your shoulders and hips from the photo.');

  return { shoulderToHip: shoulder / hip, waistToHip: waist / hip, legToTorso, clothing, warnings };
}

function shapeFromPhoto(p: PhotoBody, styling: Styling): BodyShape {
  const sh = p.shoulderToHip, wh = p.clothing === 'fitted' ? p.waistToHip : NaN;
  if (styling === 'women') {
    if (sh < 0.95) return 'pear';
    if (sh > 1.15) return 'invertedTriangle';
    if (!isNaN(wh) && wh < 0.78) return 'hourglass';
    if (!isNaN(wh) && wh > 0.95) return 'apple';
    return 'rectangle';
  }
  if (!isNaN(wh) && wh > 0.98) return 'oval';
  if (sh < 1.0) return 'triangle';
  if (sh > 1.3) return 'invertedTriangle';
  if (sh > 1.12) return 'trapezoid';
  return 'rectangle';
}

export function analyseBody(m: Measurements, photo: PhotoBody | null, styling: Styling, picked?: BodyShape | null): BodyAnalysis | null {
  const fromM = shapeFromMeasurements(m, styling);
  const notes: string[] = [];
  const hCm = toCm(m.height, m.unit);
  const height = hCm
    ? styling === 'women'
      ? hCm < 157 ? 'petite' : hCm > 170 ? 'tall' : 'average'
      : hCm < 167 ? 'petite' : hCm > 183 ? 'tall' : 'average'
    : null;
  const legs = photo && !isNaN(photo.legToTorso)
    ? photo.legToTorso < 1.35 ? 'shorter' : photo.legToTorso > 1.65 ? 'longer' : 'balanced'
    : null;

  // The person picked their own shape from the pictures. Measurements, if given, still win.
  if (picked && !fromM) {
    if (photo) {
      const fromP = shapeFromPhoto(photo, styling);
      if (fromP !== picked) notes.push(`You picked ${BODY_LABEL[picked].toLowerCase()}; your photo looks closer to ${BODY_LABEL[fromP].toLowerCase()}. Measurements would settle it.`);
    }
    return { shape: picked, source: 'self', confidence: 'fair', height, legs, photo, notes };
  }
  if (fromM) {
    let confidence: BodyAnalysis['confidence'] = 'good';
    if (photo) {
      const fromP = shapeFromPhoto(photo, styling);
      if (fromP !== fromM) {
        notes.push(`Your measurements say ${BODY_LABEL[fromM].toLowerCase()}, but your photo looks closer to ${BODY_LABEL[fromP].toLowerCase()}. We've gone with your measurements. Re-measure if this feels off.`);
        confidence = 'fair';
      }
    }
    return { shape: fromM, source: 'measurements', confidence, height, legs, photo, notes };
  }
  if (photo) {
    notes.push('This is estimated from your photo only. Adding your bust, waist and hip measurements makes it much more accurate.');
    return { shape: shapeFromPhoto(photo, styling), source: 'photo', confidence: photo.clothing === 'fitted' && photo.warnings.length === 0 ? 'fair' : 'low', height, legs, photo, notes };
  }
  return null;
}
