// Face shape from MediaPipe Face Landmarker points. Deterministic: the same photo gives the same answer.
// Thresholds are starting heuristics, to be calibrated against stylist labels (see docs/research/02).
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { maskAt, SEG, type Mask } from './vision';

export const FACE_SHAPES = ['oval', 'round', 'square', 'heart', 'oblong', 'diamond'] as const;
export type FaceShape = (typeof FACE_SHAPES)[number];

export type FaceAnalysis = {
  scores: Record<FaceShape, number>; // 0..1, sums to 1
  top: [FaceShape, FaceShape];
  ratios: { lengthToWidth: number; jawToCheek: number; foreheadToCheek: number; chinToJaw: number; jawAngle: number };
  quality: { rollDeg: number; yaw: number; foreheadCovered: boolean; faceWidthPx: number };
  warnings: string[];
  confidence: 'good' | 'fair' | 'low';
  box: { x: number; y: number; w: number; h: number }; // face crop in canvas px (used for draping)
};

type P = { x: number; y: number };

// Ideal ratio values per shape: [mean, spread, weight].
const TEMPLATES: Record<FaceShape, Record<'R' | 'J' | 'F' | 'A', [number, number, number]>> = {
  oval:    { R: [1.42, 0.08, 1], J: [0.8, 0.06, 1], F: [0.86, 0.06, 1], A: [150, 10, 0.5] },
  round:   { R: [1.2, 0.08, 1.2], J: [0.84, 0.06, 1], F: [0.88, 0.06, 0.8], A: [155, 10, 0.6] },
  square:  { R: [1.24, 0.08, 1], J: [0.9, 0.05, 1.2], F: [0.9, 0.06, 0.8], A: [140, 8, 0.8] },
  oblong:  { R: [1.6, 0.09, 1.3], J: [0.86, 0.06, 0.8], F: [0.89, 0.06, 0.8], A: [146, 10, 0.4] },
  heart:   { R: [1.4, 0.09, 0.8], J: [0.76, 0.05, 1], F: [0.94, 0.05, 1.2], A: [152, 10, 0.4] },
  diamond: { R: [1.42, 0.09, 0.8], J: [0.76, 0.05, 1], F: [0.8, 0.05, 1.2], A: [150, 10, 0.4] },
};

const dist = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
const angleAt = (a: P, v: P, b: P) => {
  const u = { x: a.x - v.x, y: a.y - v.y }, w = { x: b.x - v.x, y: b.y - v.y };
  const cos = (u.x * w.x + u.y * w.y) / (Math.hypot(u.x, u.y) * Math.hypot(w.x, w.y));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};

export function analyseFace(lm: NormalizedLandmark[], W: number, H: number, mask: Mask | null): FaceAnalysis {
  const p = (i: number): P => ({ x: lm[i].x * W, y: lm[i].y * H });
  const warnings: string[] = [];

  // Head pose gates.
  const eyeR = p(33), eyeL = p(263);
  const rollDeg = (Math.atan2(eyeL.y - eyeR.y, eyeL.x - eyeR.x) * 180) / Math.PI;
  const nose = p(1), cR = p(234), cL = p(454);
  const yaw = (dist(nose, cR) - dist(nose, cL)) / (dist(nose, cR) + dist(nose, cL));
  if (Math.abs(rollDeg) > 8) warnings.push('Your head is tilted. Hold the phone level for a more accurate read.');
  if (Math.abs(yaw) > 0.12) warnings.push('Your face is turned to one side. Face the camera straight on.');

  const cheekW = dist(cR, cL);
  const jawW = dist(p(172), p(397));
  const foreheadW = dist(p(103), p(332));
  const chinW = dist(p(176), p(400));
  const jawAngle = (angleAt(p(132), p(172), p(149)) + angleAt(p(361), p(397), p(378))) / 2;

  // Landmark 10 sits on the upper forehead, not the hairline. Walk "up" the face from it
  // until the segmenter stops seeing face skin, to find the hairline.
  const top = p(10), chin = p(152);
  const up = { x: (top.x - chin.x) / dist(top, chin), y: (top.y - chin.y) / dist(top, chin) };
  let extra = 0;
  let foreheadCovered = false;
  if (mask) {
    const limit = cheekW * 0.6;
    for (let s = 0; s < limit; s += 1) {
      const x = top.x + up.x * s, y = top.y + up.y * s;
      if (x < 0 || y < 0 || x >= W || y >= H) break;
      if (maskAt(mask, x, y, W, H) !== SEG.faceSkin) break;
      extra = s;
    }
    if (extra < cheekW * 0.05) foreheadCovered = true;
  } else {
    extra = dist(top, chin) * 0.18;
  }
  if (foreheadCovered) {
    warnings.push('Your forehead looks covered (fringe, hair or a scarf). Pull hair back so we can see your hairline.');
    extra = dist(top, chin) * 0.18; // fall back to an average forehead
  }
  const length = dist(top, chin) + extra;

  const ratios = {
    lengthToWidth: length / cheekW,
    jawToCheek: jawW / cheekW,
    foreheadToCheek: foreheadW / cheekW,
    chinToJaw: chinW / jawW,
    jawAngle,
  };

  const raw = {} as Record<FaceShape, number>;
  for (const shape of FACE_SHAPES) {
    const t = TEMPLATES[shape];
    const z = (x: number, [m, s, w]: [number, number, number]) => w * ((x - m) / s) ** 2;
    const e = z(ratios.lengthToWidth, t.R) + z(ratios.jawToCheek, t.J) + z(ratios.foreheadToCheek, t.F) + z(jawAngle, t.A);
    raw[shape] = Math.exp(-0.5 * e);
  }
  const sum = Object.values(raw).reduce((a, b) => a + b, 0) || 1;
  const scores = {} as Record<FaceShape, number>;
  for (const s of FACE_SHAPES) scores[s] = raw[s] / sum;
  const ranked = [...FACE_SHAPES].sort((a, b) => scores[b] - scores[a]);

  if (cheekW < W * 0.18) warnings.push('Your face is small in the frame. Move a little closer, or crop the photo.');
  const margin = scores[ranked[0]] - scores[ranked[1]];
  const confidence: FaceAnalysis['confidence'] =
    warnings.length >= 2 || foreheadCovered ? 'low' : margin > 0.25 && warnings.length === 0 ? 'good' : 'fair';

  // Crop box around the face for the virtual drape (a bit wider than the face).
  const xs = lm.map((l) => l.x * W), ys = lm.map((l) => l.y * H);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const padX = (maxX - minX) * 0.35, padTop = (maxY - minY) * 0.45, padBottom = (maxY - minY) * 0.25;
  const box = {
    x: Math.max(0, minX - padX),
    y: Math.max(0, minY - padTop),
    w: Math.min(W, maxX + padX) - Math.max(0, minX - padX),
    h: Math.min(H, maxY + padBottom) - Math.max(0, minY - padTop),
  };

  return {
    scores,
    top: [ranked[0], ranked[1]],
    ratios,
    quality: { rollDeg, yaw, foreheadCovered, faceWidthPx: cheekW },
    warnings,
    confidence,
    box,
  };
}
