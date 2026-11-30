// Face shapes, body shapes and hairstyles, drawn from proportions so they read as a consistent set.
import type { ReactNode } from 'react';
import type { BodyShape, Styling } from '../lib/body';
import type { FaceShape } from '../lib/face';
import { mirrorLoop, smoothClosed, type P } from './path';

const INK = '#2b2520';
const HAIR = '#2e2420';

// Right half of each face outline, top centre → chin centre, in a 100 × 120 box.
const FACE: Record<FaceShape, P[]> = {
  oval: [[50, 14], [66, 17], [77, 30], [81, 50], [79, 70], [71, 88], [60, 99], [50, 102]],
  round: [[50, 18], [68, 20], [80, 32], [84, 52], [82, 72], [72, 88], [60, 96], [50, 98]],
  square: [[50, 16], [69, 17], [78, 21], [81, 34], [81, 60], [80, 79], [76, 88], [62, 95], [50, 97]],
  heart: [[50, 19], [59, 16], [72, 18], [82, 30], [83, 47], [77, 67], [65, 85], [55, 98], [50, 101]],
  oblong: [[50, 10], [64, 12], [73, 20], [76, 40], [76, 66], [74, 86], [66, 100], [57, 106], [50, 108]],
  diamond: [[50, 14], [58, 16], [67, 25], [77, 42], [83, 54], [77, 70], [66, 88], [56, 99], [50, 102]],
};

// Where to draw the width guides for each shape: forehead, cheekbones, jaw (y), and their half-widths.
const GUIDES: Record<FaceShape, { y: [number, number, number]; w: [number, number, number]; top: number; chin: number }> = {
  oval: { y: [32, 52, 80], w: [26, 31, 24], top: 14, chin: 102 },
  round: { y: [34, 54, 78], w: [28, 34, 29], top: 18, chin: 98 },
  square: { y: [30, 54, 80], w: [30, 31, 30], top: 16, chin: 97 },
  heart: { y: [30, 50, 78], w: [31, 32, 21], top: 18, chin: 101 },
  oblong: { y: [30, 56, 84], w: [24, 26, 24], top: 10, chin: 108 },
  diamond: { y: [28, 54, 80], w: [18, 33, 22], top: 14, chin: 102 },
};

export function faceOutline(shape: FaceShape) { return smoothClosed(mirrorLoop(FACE[shape])); }

function Features({ shape }: { shape: FaceShape }) {
  const dy = shape === 'oblong' ? 4 : shape === 'round' ? 1 : 0;
  return (
    <g stroke={INK} strokeWidth={1.4} fill="none" strokeLinecap="round" opacity={0.85}>
      <path d={`M 35 ${47 + dy} Q 40 ${44 + dy} 45 ${46 + dy} M 55 ${46 + dy} Q 60 ${44 + dy} 65 ${47 + dy}`} />
      <ellipse cx={39.5} cy={54 + dy} rx={3.4} ry={1.9} fill={INK} stroke="none" />
      <ellipse cx={60.5} cy={54 + dy} rx={3.4} ry={1.9} fill={INK} stroke="none" />
      <path d={`M 50 ${57 + dy} Q 48 ${66 + dy} 51 ${68 + dy}`} />
      <path d={`M 43 ${78 + dy} Q 50 ${83 + dy} 57 ${78 + dy}`} />
    </g>
  );
}

/** A face shape, optionally with the forehead / cheekbone / jaw guides the analysis measures. */
export function FaceArt({ shape, skin = '#d9b48f', guides = false, hair, size }: { shape: FaceShape; skin?: string; guides?: boolean; hair?: ReactNode; size?: number }) {
  const g = GUIDES[shape];
  return (
    <svg viewBox="0 0 100 120" width={size} role="img" aria-label={`${shape} face shape`}>
      {hair}
      <path d={faceOutline(shape)} fill={skin} stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
      <Features shape={shape} />
      {guides && (
        <g stroke="#0e5f5c" strokeWidth={1.2} strokeDasharray="3 2.5" fill="none">
          {g.y.map((y, i) => <line key={y} x1={50 - g.w[i]} x2={50 + g.w[i]} y1={y} y2={y} />)}
          <line x1={92} x2={92} y1={g.top} y2={g.chin} />
          <path d={`M 89 ${g.top} L 95 ${g.top} M 89 ${g.chin} L 95 ${g.chin}`} strokeDasharray="none" />
        </g>
      )}
    </svg>
  );
}

// ---------- body shapes ----------
type BodyParams = { sh: number; bu: number; wa: number; hi: number };
const BODY: Record<Styling, Partial<Record<BodyShape, BodyParams>>> = {
  women: {
    hourglass: { sh: 0.92, bu: 0.95, wa: 0.54, hi: 0.96 },
    pear: { sh: 0.68, bu: 0.7, wa: 0.6, hi: 1.12 },
    apple: { sh: 0.86, bu: 1.04, wa: 1.06, hi: 0.84 },
    rectangle: { sh: 0.84, bu: 0.82, wa: 0.8, hi: 0.82 },
    invertedTriangle: { sh: 1.14, bu: 1.0, wa: 0.66, hi: 0.68 },
  },
  men: {
    trapezoid: { sh: 1.0, bu: 0.92, wa: 0.78, hi: 0.8 },
    invertedTriangle: { sh: 1.2, bu: 1.04, wa: 0.7, hi: 0.72 },
    rectangle: { sh: 0.88, bu: 0.86, wa: 0.82, hi: 0.84 },
    triangle: { sh: 0.78, bu: 0.8, wa: 0.9, hi: 1.04 },
    oval: { sh: 0.9, bu: 1.0, wa: 1.12, hi: 0.92 },
  },
};

const Y = { shoulder: 34, bust: 48, waist: 64, hip: 80 };

export function BodyArt({ shape, styling, skin = '#d9b48f', guides = false, size }: { shape: BodyShape; styling: Styling; skin?: string; guides?: boolean; size?: number }) {
  const p = BODY[styling][shape] ?? BODY[styling][styling === 'women' ? 'rectangle' : 'trapezoid']!;
  const S = 50 + p.sh * 21, B = 50 + p.bu * 18, W = 50 + p.wa * 18, H = 50 + p.hi * 20;
  const right: P[] = [
    [50, 25.5], [54, 27], [56, 30], [S - 3, 32], [S, 35], [B + 0.6, 41], [B, Y.bust], [W, Y.waist], [H, Y.hip],
    [H - 2.5, 96], [58.5, 122], [56, 150], [52.5, 151], [52.2, 124], [50.8, 97], [50, 95],
  ];
  const body = smoothClosed(mirrorLoop(right));
  // Arms: drawn as a thick ink stroke with a slightly thinner skin stroke on top, so they get an outline.
  const arm = (side: 1 | -1) => {
    const x = (v: number) => 50 + side * (v - 50);
    return `M ${x(S - 1)} 36 C ${x(S + 3)} 52 ${x(S + 4)} 70 ${x(S + 5)} 90`;
  };
  return (
    <svg viewBox="0 0 100 160" width={size} role="img" aria-label={`${shape} body shape`}>
      {[1, -1].map((s) => (
        <g key={s} fill="none" strokeLinecap="round">
          <path d={arm(s as 1 | -1)} stroke={INK} strokeWidth={7.2} />
          <path d={arm(s as 1 | -1)} stroke={skin} strokeWidth={4.4} />
        </g>
      ))}
      <path d={body} fill={skin} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <circle cx={50} cy={15} r={9.5} fill={skin} stroke={INK} strokeWidth={1.4} />
      {guides && (
        <g stroke="#0e5f5c" strokeWidth={1.1} strokeDasharray="3 2" opacity={0.9}>
          <line x1={100 - S - 2} x2={S + 2} y1={Y.shoulder} y2={Y.shoulder} />
          <line x1={100 - B - 1} x2={B + 1} y1={Y.bust} y2={Y.bust} />
          <line x1={100 - W - 1} x2={W + 1} y1={Y.waist} y2={Y.waist} />
          <line x1={100 - H - 1} x2={H + 1} y1={Y.hip} y2={Y.hip} />
        </g>
      )}
    </svg>
  );
}

// ---------- hair ----------
export type HairStyle =
  | 'longLayers' | 'lob' | 'chinBob' | 'pixie' | 'sideFringe' | 'curtainBangs' | 'waves' | 'crownVolume' | 'sleekBack'
  | 'bluntBob' | 'bluntFringe' | 'longFlat' | 'tuckedBehindEars' | 'centrePart'
  | 'quiff' | 'crew' | 'sidePart' | 'buzz' | 'texturedFringe' | 'longerSides' | 'bowl'
  | 'fullBeard' | 'boxedBeard' | 'stubble' | 'pointedBeard' | 'goatee';

// Shapes in the face's 100 × 120 box. "back" sits behind the face, "front" on top of it.
const cap = (hairline: P[], top = 2, sides = 40): P[] => [[18, sides], [19, 20], [32, 7], [50, top], [68, 7], [81, 20], [82, sides], ...hairline];
const HAIRLINE_MID: P[] = [[77, 34], [70, 24], [50, 20], [30, 24], [23, 34]];
const HAIRLINE_SIDE: P[] = [[77, 34], [72, 23], [58, 19], [40, 22], [26, 30], [23, 38]];

const HAIRSTYLES: Record<HairStyle, { back?: P[]; front?: P[]; beard?: P[]; dots?: boolean; bun?: boolean; part?: [P, P]; light?: boolean }> = {
  longLayers: { back: [[50, 3], [80, 8], [92, 32], [93, 76], [96, 118], [86, 132], [77, 120], [66, 130], [56, 118], [44, 118], [34, 130], [23, 120], [14, 132], [4, 118], [7, 76], [8, 32], [20, 8]], front: cap(HAIRLINE_SIDE) },
  lob: { back: [[50, 3], [80, 8], [91, 32], [92, 72], [92, 108], [80, 112], [20, 112], [8, 108], [8, 72], [9, 32], [20, 8]], front: cap(HAIRLINE_SIDE) },
  chinBob: { back: [[50, 3], [80, 8], [92, 32], [94, 66], [92, 92], [80, 96], [20, 96], [8, 92], [6, 66], [8, 32], [20, 8]], front: cap(HAIRLINE_SIDE) },
  bluntBob: { back: [[50, 3], [80, 8], [91, 32], [92, 70], [92, 84], [8, 84], [8, 70], [9, 32], [20, 8]], front: cap([[78, 40], [78, 30], [22, 30], [22, 40]]) },
  pixie: { front: [[17, 44], [16, 24], [28, 6], [50, 0], [72, 6], [84, 24], [83, 44], [79, 46], [76, 30], [66, 30], [58, 24], [46, 30], [36, 26], [28, 34], [22, 46]] },
  sideFringe: { back: [[50, 3], [80, 8], [92, 32], [93, 76], [94, 112], [6, 112], [7, 76], [8, 32], [20, 8]], front: cap([[78, 30], [70, 26], [50, 30], [36, 38], [26, 46], [21, 50]], 2, 50) },
  curtainBangs: { back: [[50, 3], [80, 8], [92, 32], [93, 76], [94, 114], [6, 114], [7, 76], [8, 32], [20, 8]], front: cap([[78, 44], [72, 34], [58, 28], [50, 20], [42, 28], [28, 34], [22, 44]], 2, 48) },
  waves: { back: [[50, 3], [82, 8], [96, 30], [90, 50], [98, 70], [90, 90], [98, 110], [86, 124], [70, 116], [30, 116], [14, 124], [2, 110], [10, 90], [2, 70], [10, 50], [4, 30], [18, 8]], front: cap(HAIRLINE_SIDE) },
  crownVolume: { back: [[50, -6], [82, 0], [94, 30], [93, 80], [94, 112], [6, 112], [7, 80], [6, 30], [18, 0]], front: cap(HAIRLINE_MID, -8) },
  sleekBack: { front: [[19, 38], [20, 20], [33, 8], [50, 4], [67, 8], [80, 20], [81, 38], [76, 32], [66, 24], [50, 21], [34, 24], [24, 32]], bun: true },
  bluntFringe: { back: [[50, 3], [80, 8], [92, 32], [93, 76], [94, 114], [6, 114], [7, 76], [8, 32], [20, 8]], front: cap([[79, 46], [78, 42], [22, 42], [21, 46]], 2, 46) },
  longFlat: { back: [[50, 3], [76, 8], [84, 32], [84, 80], [84, 124], [16, 124], [16, 80], [16, 32], [24, 8]], front: cap(HAIRLINE_MID) },
  tuckedBehindEars: { back: [[50, 3], [80, 8], [90, 32], [86, 60], [90, 96], [80, 100], [20, 100], [10, 96], [14, 60], [10, 32], [20, 8]], front: cap(HAIRLINE_SIDE) },
  centrePart: { back: [[50, 3], [76, 8], [84, 32], [84, 80], [84, 118], [16, 118], [16, 80], [16, 32], [24, 8]], front: cap(HAIRLINE_MID), part: [[50, 4], [50, 20]] },
  quiff: { front: [[19, 42], [18, 24], [26, 8], [40, -6], [58, -9], [72, -2], [82, 16], [82, 42], [78, 40], [76, 28], [62, 22], [44, 22], [28, 26], [23, 40]] },
  crew: { front: [[19, 40], [19, 22], [31, 9], [50, 5], [69, 9], [81, 22], [81, 40], [77, 36], [70, 27], [50, 24], [30, 27], [23, 36]] },
  sidePart: { front: [[19, 40], [19, 20], [32, 6], [50, 2], [70, 6], [82, 20], [81, 40], [77, 34], [71, 24], [56, 21], [40, 23], [28, 28], [23, 38]], part: [[36, 6], [38, 22]] },
  buzz: { front: [[20, 38], [21, 22], [32, 11], [50, 8], [68, 11], [79, 22], [80, 38], [76, 32], [68, 25], [50, 23], [32, 25], [24, 32]], light: true },
  texturedFringe: { front: [[18, 42], [18, 22], [30, 6], [50, 1], [70, 6], [82, 22], [82, 42], [78, 38], [74, 34], [68, 37], [62, 33], [56, 37], [50, 33], [44, 37], [38, 33], [32, 37], [26, 34], [22, 40]] },
  longerSides: { front: [[16, 62], [16, 22], [30, 6], [50, 1], [70, 6], [84, 22], [84, 62], [79, 60], [77, 34], [70, 24], [50, 21], [30, 24], [23, 34], [21, 60]] },
  bowl: { front: [[17, 46], [17, 22], [30, 5], [50, 0], [70, 5], [83, 22], [83, 46], [83, 40], [17, 40]] },
  fullBeard: { beard: [[20, 58], [23, 78], [32, 96], [42, 106], [50, 108], [58, 106], [68, 96], [77, 78], [80, 58], [74, 66], [66, 74], [58, 76], [50, 72], [42, 76], [34, 74], [26, 66]] },
  boxedBeard: { beard: [[22, 64], [25, 82], [34, 96], [50, 100], [66, 96], [75, 82], [78, 64], [70, 72], [60, 76], [50, 73], [40, 76], [30, 72]] },
  stubble: { dots: true },
  pointedBeard: { beard: [[22, 62], [26, 82], [38, 100], [50, 116], [62, 100], [74, 82], [78, 62], [70, 72], [60, 76], [50, 73], [40, 76], [30, 72]] },
  goatee: { beard: [[40, 78], [42, 92], [50, 102], [58, 92], [60, 78], [56, 84], [50, 86], [44, 84]] },
};

export function HairArt({ style, faceShape = 'oval', skin = '#d9b48f', size }: { style: HairStyle; faceShape?: FaceShape; skin?: string; size?: number }) {
  const h = HAIRSTYLES[style];
  const isBeard = Boolean(h.beard || h.dots);
  const baseHair = isBeard ? HAIRSTYLES.crew : undefined; // beards are shown with a short cut
  const front = h.front ?? baseHair?.front;
  const behind = (
    <>
      {h.back && <path d={smoothClosed(h.back)} fill={HAIR} />}
      {h.bun && <circle cx={50} cy={2} r={10} fill={HAIR} />}
    </>
  );
  return (
    <svg viewBox="-4 -12 108 136" width={size} role="img" aria-label={`${style} hairstyle`}>
      {behind}
      <path d={faceOutline(faceShape)} fill={skin} stroke={INK} strokeWidth={1.6} />
      <Features shape={faceShape} />
      {h.beard && <path d={smoothClosed(h.beard)} fill={HAIR} />}
      {h.beard && <path d="M 43 79 Q 50 83 57 79" stroke="#b98d7a" strokeWidth={1.4} fill="none" strokeLinecap="round" />}
      {h.dots && (
        <g fill={HAIR} opacity={0.55}>
          {Array.from({ length: 70 }, (_, i) => {
            const t = i / 70, a = Math.PI * (0.15 + 0.7 * t), r = 30 + (i % 3) * 2.5;
            return <circle key={i} cx={50 + Math.cos(a) * r * (i % 2 ? 1 : -1) * 0.95} cy={68 + Math.sin(a) * r * 0.95} r={0.8} />;
          })}
        </g>
      )}
      {front && <path d={smoothClosed(front, 0.85)} fill={HAIR} opacity={h.light ? 0.55 : 1} />}
      {h.part && <path d={`M ${h.part[0][0]} ${h.part[0][1]} L ${h.part[1][0]} ${h.part[1][1]}`} stroke={skin} strokeWidth={1.2} />}
    </svg>
  );
}
