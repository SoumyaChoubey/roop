// Parametric garment flats: one generator for tops, kurtas, dresses, blouses and men's shirts/kurtas,
// plus bottoms, sarees, lehengas and jackets. Box: 100 × 140. Garments are filled with the person's palette colour.
import { useId, type ReactNode } from 'react';
import { curveThrough, M, L, Q, xAt, shade, safeId, type P } from './path';

const INK = '#2b2520';

export type Neck = 'round' | 'high' | 'crew' | 'v' | 'deepV' | 'u' | 'scoop' | 'sweetheart' | 'boat' | 'square' | 'mandarin' | 'shirtCollar' | 'offShoulder' | 'keyhole' | 'halter';
export type Sleeve = 'none' | 'cap' | 'short' | 'puff' | 'elbow' | 'threeQuarter' | 'full' | 'bell' | 'raglan' | 'batwing';
export type Silhouette = 'fitted' | 'straight' | 'aLine' | 'flared' | 'anarkali' | 'empire' | 'kaftan' | 'peplum' | 'bodycon' | 'shift' | 'boxy' | 'tent' | 'wrap' | 'fitFlare';
export type Detail = 'waistSeam' | 'empireSeam' | 'wrapLine' | 'tie' | 'tiers' | 'placket' | 'buttons' | 'yoke' | 'pleats' | 'slits' | 'princess' | 'belt' | 'stripesV' | 'stripesH' | 'print' | 'jacket' | 'embellishShoulder' | 'hemBorder' | 'frontSlit' | 'pocket';

export type GarmentSpec = { sil: Silhouette; neck?: Neck; sleeve?: Sleeve; hem: number; details?: Detail[]; male?: boolean; fit?: 'slim' | 'regular' | 'relaxed' };

const NY = 12, SHY = 17, ARM = 30, BUST = 36, WAIST = 50, HIP = 64;

function dims(s: GarmentSpec) {
  const m = s.male;
  const adj = s.fit === 'slim' ? -1.5 : s.fit === 'relaxed' ? 2.5 : 0;
  return { sh: m ? 20 : 17, b: (m ? 18 : 15) + adj, w: (m ? 17 : 11.5) + adj * 1.3, h: (m ? 17.5 : 16) + adj };
}

/** Right-side points (absolute x) from armpit to hem. */
function sidePoints(s: GarmentSpec): P[] {
  const { b, w, h } = dims(s);
  const hem = s.hem;
  const lin = (base: number, from: number, k: number) => base + Math.max(0, hem - from) * k;
  let pts: [number, number][];
  switch (s.sil) {
    case 'fitted': case 'wrap': pts = [[b + 0.5, ARM], [b, BUST], [w, WAIST], [h, HIP], [lin(h, HIP, 0.08), hem]]; break;
    case 'straight': pts = [[b + 0.5, ARM], [b, BUST], [Math.max(w, b - 1.5), WAIST], [Math.max(h, b), HIP], [lin(Math.max(h, b), HIP, 0.05), hem]]; break;
    case 'shift': pts = [[b + 0.5, ARM], [b + 1, BUST], [b + 1.5, WAIST], [b + 2, HIP], [b + 2, hem]]; break;
    case 'aLine': pts = [[b + 0.5, ARM], [b, BUST], [b + 1, WAIST], [b + 4, HIP], [lin(b + 4, HIP, 0.3), hem]]; break;
    case 'flared': case 'tent': pts = [[b + 0.5, ARM], [b, BUST], [b + 2.5, WAIST], [b + 7, HIP], [lin(b + 7, HIP, 0.45), hem]]; break;
    case 'anarkali': pts = [[b + 0.5, ARM], [b, BUST], [w, 46], [w + 4, 52], [w + 11, 66], [lin(w + 11, 66, 0.5), hem]]; break;
    case 'fitFlare': pts = [[b + 0.5, ARM], [b, BUST], [w, WAIST], [w + 6, 58], [lin(w + 6, 58, 0.42), hem]]; break;
    case 'empire': pts = [[b + 0.5, ARM], [b, BUST], [b - 1, 40], [b + 1, 58], [lin(b + 1, 58, 0.22), hem]]; break;
    case 'kaftan': case 'boxy': pts = [[b + (s.sil === 'kaftan' ? 9 : 3), ARM], [b + (s.sil === 'kaftan' ? 9 : 3), hem]]; break;
    case 'peplum': pts = [[b + 0.5, ARM], [b, BUST], [w, WAIST], [w + 1.5, 53], [w + 9, hem]]; break;
    case 'bodycon': pts = [[b + 0.5, ARM], [b, BUST], [w, WAIST], [h, HIP], [lin(h, HIP, -0.06), hem]]; break;
  }
  const out = pts.filter(([, y], i) => y < hem || i === pts.length - 1);
  out[out.length - 1] = [out[out.length - 1][0], hem];
  return out.map(([dx, y]) => [50 + dx, y] as P);
}

function neckline(neck: Neck, nwOverride?: number): { start: P; d: string; end: P } {
  const nw = nwOverride ?? ({ round: 6, high: 5, crew: 6, v: 6.5, deepV: 7, u: 7, scoop: 9, sweetheart: 7.5, boat: 12, square: 8, mandarin: 5, shirtCollar: 6, offShoulder: 0, keyhole: 6, halter: 4 } as Record<Neck, number>)[neck];
  const a: P = [50 - nw, NY], b: P = [50 + nw, NY];
  const d = {
    round: Q([50, 21], b), high: Q([50, 16], b), crew: Q([50, 18.5], b), keyhole: Q([50, 19], b),
    v: L([50, 27]) + L(b), deepV: L([50, 34]) + L(b),
    u: ` C ${a[0]} 28 ${b[0]} 28 ${b[0]} ${NY}`, scoop: ` C ${a[0] + 1} 25 ${b[0] - 1} 25 ${b[0]} ${NY}`,
    sweetheart: ` C ${a[0] - 1} 20 47 25 50 21 C 53 25 ${b[0] + 1} 20 ${b[0]} ${NY}`,
    boat: Q([50, 16.5], b), square: L([a[0], 22]) + L([b[0], 22]) + L(b), mandarin: Q([50, 15.5], b),
    shirtCollar: L([50, 22]) + L(b), offShoulder: '', halter: Q([50, 15], b),
  }[neck];
  return { start: a, d, end: b };
}

function sleevePath(s: GarmentSpec, sh: number, b: number): string | null {
  const sleeve = s.sleeve ?? 'none';
  if (sleeve === 'none' || sleeve === 'batwing') return null;
  const S: P = [50 + sh, SHY], A: P = [50 + b + 0.5, ARM];
  const dir: P = [0.24, 0.97], perp: P = [0.97, -0.24];
  const len = { cap: 7, short: 13, puff: 11, elbow: 27, threeQuarter: 38, full: 50, bell: 38, raglan: 38 }[sleeve];
  const end = { cap: 12, short: 12.5, puff: 11, elbow: 10, threeQuarter: 9, full: 8, bell: 20, raglan: 9 }[sleeve];
  const mid: P = [(S[0] + A[0]) / 2, (S[1] + A[1]) / 2];
  const c: P = [mid[0] + dir[0] * len, mid[1] + dir[1] * len];
  const eo: P = [c[0] + perp[0] * end / 2, c[1] + perp[1] * end / 2];
  const ei: P = [c[0] - perp[0] * end / 2, c[1] - perp[1] * end / 2];
  if (sleeve === 'cap') return M(S) + Q([S[0] + 6, S[1] + 4], [A[0] + 3, A[1] - 5]) + L(A) + ' Z';
  if (sleeve === 'puff') return M(S) + ` C ${S[0] + 5} ${S[1] - 3} ${eo[0] + 4} ${eo[1] - 6} ${eo[0]} ${eo[1]}` + Q([c[0], c[1] + 2.5], ei) + L(A) + ' Z';
  return M(S) + L(eo) + (sleeve === 'bell' ? Q([c[0], c[1] + 5], ei) : L(ei)) + L(A) + ' Z';
}

const mirror = (d: string) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${(100 - Number(x)).toFixed(2)} ${y}`);

export function GarmentArt({ spec, fill = '#127a7a', size, under, zoom }: { spec: GarmentSpec; fill?: string; size?: number; under?: ReactNode; zoom?: 'neck' }) {
  const id = safeId(useId());
  const { sh, b, w } = dims(spec);
  const neck = spec.neck ?? 'round';
  const det = new Set(spec.details ?? []);
  const side = sidePoints(spec);
  const hem = spec.hem;
  const hemR = side[side.length - 1];
  const hemHalf = hemR[0] - 50;
  const leftSide = side.map(([x, y]) => [100 - x, y] as P).reverse();
  const flaring = hemHalf > b + 6;

  let d: string;
  if (neck === 'offShoulder') {
    const top: P = [50 + sh + 1, 22], topL: P = [100 - top[0], top[1]];
    d = M(topL) + Q([50, 27], top) + curveThrough([top, ...side]) + Q([50, hem + (flaring ? hemHalf * 0.12 : 1)], [100 - hemR[0], hem]) + curveThrough([[100 - hemR[0], hem], ...leftSide.slice(1), topL]) + ' Z';
  } else {
    const n = neckline(neck, spec.sil === 'kaftan' ? 7 : undefined);
    const S: P = [50 + sh, SHY];
    d = M(n.start) + n.d + L(S) + curveThrough([S, ...side]) + Q([50, hem + (flaring ? hemHalf * 0.12 : 1)], [100 - hemR[0], hem]) + curveThrough([[100 - hemR[0], hem], ...leftSide.slice(1), [50 - sh, SHY]]) + L(n.start) + ' Z';
  }
  const sl = neck === 'offShoulder' ? null : sleevePath(spec, sh, b);
  const batwing = spec.sleeve === 'batwing' || spec.sil === 'kaftan';
  const stroke = { stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const line = { stroke: shade(fill, -0.45), strokeWidth: 1, fill: 'none', strokeLinecap: 'round' as const };
  const at = (y: number) => xAt(side, y);

  return (
    <svg viewBox={zoom === 'neck' ? '18 2 64 38' : `0 3 100 ${Math.max(52, Math.min(137, hem + 9))}`} width={size} role="img" aria-label="garment silhouette">
      <defs><clipPath id={`c${id}`}><path d={d} /></clipPath></defs>
      {under}
      {batwing && <path d={`M ${50 - sh} ${SHY} Q ${50 - sh - 16} 30 ${50 - b - 9} 46 L ${50 - b - 4} 46 Z M ${50 + sh} ${SHY} Q ${50 + sh + 16} 30 ${50 + b + 9} 46 L ${50 + b + 4} 46 Z`} fill={fill} {...stroke} />}
      {sl && <><path d={sl} fill={fill} {...stroke} /><path d={mirror(sl)} fill={fill} {...stroke} /></>}
      <path d={d} fill={fill} {...stroke} />
      <g clipPath={`url(#c${id})`}>
        {det.has('stripesV') && Array.from({ length: 12 }, (_, i) => <line key={i} x1={20 + i * 5.5} x2={20 + i * 5.5} y1={0} y2={140} stroke={shade(fill, -0.35)} strokeWidth={1.6} />)}
        {det.has('stripesH') && Array.from({ length: 22 }, (_, i) => <line key={i} y1={14 + i * 6} y2={14 + i * 6} x1={0} x2={100} stroke={shade(fill, -0.35)} strokeWidth={1.6} />)}
        {det.has('print') && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={22 + (i % 8) * 8 + (Math.floor(i / 8) % 2) * 4} cy={22 + Math.floor(i / 8) * 18} r={1.6} fill={shade(fill, 0.55)} />)}
        {det.has('hemBorder') && <path d={`M 0 ${hem - 6} L 100 ${hem - 6} L 100 ${hem + 10} L 0 ${hem + 10} Z`} fill={shade(fill, -0.3)} />}
      </g>
      {det.has('waistSeam') && <path d={`M ${100 - at(WAIST)} ${WAIST} L ${at(WAIST)} ${WAIST}`} {...line} />}
      {det.has('empireSeam') && <path d={`M ${100 - at(40)} 40 Q 50 42 ${at(40)} 40`} {...line} />}
      {det.has('yoke') && <><path d={`M ${100 - at(28) + 1} 26 Q 50 36 ${at(28) - 1} 26`} {...line} />{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={38 + i * 4} cy={27 + Math.sin((i / 6) * Math.PI) * 3.5} r={0.9} fill={shade(fill, 0.6)} />)}</>}
      {det.has('wrapLine') && <path d={`M ${50 - 6} ${NY + 1} Q 52 34 ${at(WAIST) - 1} ${WAIST}`} {...line} strokeWidth={1.3} />}
      {det.has('tie') && <path d={`M ${at(WAIST) - 1} ${WAIST} q 6 -4 7 1 q -4 3 -7 -1 M ${at(WAIST) - 1} ${WAIST} q 3 8 1 13 M ${at(WAIST) - 1} ${WAIST} q 6 6 7 11`} {...line} strokeWidth={1.2} />}
      {det.has('placket') && <><path d={`M 50 ${neck === 'mandarin' ? 15 : 19} L 50 ${spec.male ? 40 : 32}`} {...line} />{[22, 28, 34].filter((y) => y < (spec.male ? 40 : 32)).map((y) => <circle key={y} cx={50} cy={y} r={0.9} fill={INK} />)}</>}
      {det.has('buttons') && <><path d={`M 50 ${NY + 8} L 50 ${hem}`} {...line} />{Array.from({ length: Math.floor((hem - NY - 10) / 9) }, (_, i) => <circle key={i} cx={51.5} cy={NY + 12 + i * 9} r={1} fill={INK} />)}</>}
      {det.has('frontSlit') && <path d={`M 50 ${NY + 9} L 50 ${NY + 26}`} {...line} />}
      {det.has('pleats') && Array.from({ length: 7 }, (_, i) => { const k = i - 3; return <path key={i} d={`M ${50 + k * (w / 4)} ${WAIST} L ${50 + k * (hemHalf / 3.6)} ${hem - 1}`} {...line} opacity={0.8} />; })}
      {det.has('tiers') && [0.38, 0.68].map((t) => { const y = WAIST + (hem - WAIST) * t; return <path key={t} d={`M ${100 - at(y)} ${y} Q 50 ${y + 3} ${at(y)} ${y}`} {...line} />; })}
      {det.has('princess') && [1, -1].map((s) => <path key={s} d={`M ${50 + s * (b - 4)} ${ARM + 1} Q ${50 + s * (b - 4.5)} ${BUST + 3} ${50 + s * (w - 3)} ${WAIST} L ${50 + s * (hemHalf - 6)} ${hem - 1}`} {...line} />)}
      {det.has('slits') && [1, -1].map((s) => <path key={s} d={`M ${50 + s * (hemHalf - 0.5)} ${hem} L ${50 + s * (at(hem - 13) - 51)} ${hem - 13}`} {...line} strokeWidth={1.4} />)}
      {det.has('belt') && <><path d={`M ${100 - at(WAIST) - 0.5} ${WAIST - 2} L ${at(WAIST) + 0.5} ${WAIST - 2} L ${at(WAIST + 3) + 0.5} ${WAIST + 2.5} L ${100 - at(WAIST + 3) - 0.5} ${WAIST + 2.5} Z`} fill={shade(fill, -0.4)} /><rect x={47} y={WAIST - 3} width={6} height={6.5} rx={1} fill="none" stroke="#d4a93c" strokeWidth={1.2} /></>}
      {det.has('embellishShoulder') && [1, -1].map((s) => Array.from({ length: 4 }, (_, i) => <circle key={`${s}${i}`} cx={50 + s * (8 + i * 2.8)} cy={NY + 1.5 + i * 1.3} r={1} fill="#d4a93c" />))}
      {det.has('pocket') && <path d={`M 56 ${spec.male ? 26 : 58} l 8 0 l 0 7 l -8 0 Z`} {...line} />}
      {neck === 'mandarin' && <path d={`M 45 ${NY} L 45 ${NY - 3} Q 50 ${NY - 4} 55 ${NY - 3} L 55 ${NY}`} fill={fill} {...stroke} strokeWidth={1.2} />}
      {neck === 'shirtCollar' && <path d={`M 44 ${NY - 1} L 50 ${NY + 9} L 44.5 ${NY + 11} L 41 ${NY + 1} Z M 56 ${NY - 1} L 50 ${NY + 9} L 55.5 ${NY + 11} L 59 ${NY + 1} Z`} fill={shade(fill, 0.15)} {...stroke} strokeWidth={1.1} />}
      {neck === 'keyhole' && <path d="M 50 19 Q 47 23 50 27 Q 53 23 50 19" {...line} />}
      {neck === 'halter' && <path d="M 46 12 Q 50 2 54 12" fill="none" stroke={INK} strokeWidth={1.3} />}
      {det.has('jacket') && <JacketPanels hem={Math.min(hem + 10, 136)} b={b} sh={sh} fill={shade(fill, -0.32)} />}
    </svg>
  );
}

function JacketPanels({ hem, b, sh, fill }: { hem: number; b: number; sh: number; fill: string }) {
  const panel = (s: 1 | -1) => {
    const x = (v: number) => 50 + s * v;
    return `M ${x(6)} ${NY} L ${x(sh + 1)} ${SHY} L ${x(b + 2.5)} ${ARM} L ${x(b + 6)} ${hem} L ${x(9)} ${hem} L ${x(7)} ${NY + 20} Z`;
  };
  return <g>{[1, -1].map((s) => <path key={s} d={panel(s as 1 | -1)} fill={fill} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" opacity={0.96} />)}</g>;
}

// ---------- bottoms ----------
export type BottomStyle = 'skinny' | 'straight' | 'bootcut' | 'flared' | 'wideLeg' | 'mom' | 'boyfriend' | 'palazzo' | 'churidar' | 'cigarette' | 'sharara' | 'gharara' | 'patiala' | 'dhoti' | 'salwar' | 'trouserSlim' | 'trouserStraight' | 'trouserRelaxed';
export type Rise = 'high' | 'mid' | 'low';

export function BottomsArt({ style, rise = 'mid', fill = '#4a6e9c', size, denim = false }: { style: BottomStyle; rise?: Rise; fill?: string; size?: number; denim?: boolean }) {
  const waistY = rise === 'high' ? 6 : rise === 'low' ? 18 : 11;
  const S: Record<BottomStyle, { hh: number; kw: number; ew: number; crotch?: number; hem?: number; flareFrom?: number }> = {
    skinny: { hh: 18, kw: 11, ew: 8 }, straight: { hh: 18, kw: 14, ew: 13.5 }, bootcut: { hh: 18, kw: 12.5, ew: 18 },
    flared: { hh: 18, kw: 12, ew: 24 }, wideLeg: { hh: 19, kw: 20, ew: 25 }, mom: { hh: 20, kw: 16, ew: 12.5, hem: 126 },
    boyfriend: { hh: 20, kw: 17, ew: 14, hem: 128 }, palazzo: { hh: 20, kw: 24, ew: 30 }, churidar: { hh: 18, kw: 10.5, ew: 8.5 },
    cigarette: { hh: 18, kw: 11.5, ew: 9.5, hem: 122 }, sharara: { hh: 18, kw: 12, ew: 32, flareFrom: 84 }, gharara: { hh: 18, kw: 14, ew: 30, flareFrom: 76 },
    patiala: { hh: 24, kw: 26, ew: 11, crotch: 64, hem: 118 }, dhoti: { hh: 24, kw: 18, ew: 10, crotch: 72, hem: 124 }, salwar: { hh: 22, kw: 22, ew: 10, crotch: 58, hem: 128 },
    trouserSlim: { hh: 18, kw: 12.5, ew: 11 }, trouserStraight: { hh: 19, kw: 15, ew: 14.5 }, trouserRelaxed: { hh: 20, kw: 17, ew: 16 },
  };
  const p = S[style];
  const crotch = p.crotch ?? 44, hemY = p.hem ?? 132, c = 10, wh = 15.5;
  const outer = (s: 1 | -1): P[] => {
    const x = (v: number) => 50 + s * v;
    const pts: P[] = [[x(wh), waistY], [x(p.hh), 28], [x(c + p.kw / 2), 86]];
    if (p.flareFrom) pts.splice(2, 1, [x(c + p.kw / 2), p.flareFrom]);
    pts.push([x(c + p.ew / 2), hemY]);
    return pts;
  };
  const inner = (s: 1 | -1): P[] => {
    const x = (v: number) => 50 + s * Math.max(0.7, v);
    const pts: P[] = [[x(c - p.ew / 2), hemY], [x(c - p.kw / 2), p.flareFrom ?? 86], [x(0.7), crotch]];
    return pts;
  };
  const R = outer(1), Rin = inner(1), Lout = outer(-1).reverse(), Lin = inner(-1).reverse();
  const d = M([50 - wh, waistY]) + L([50 + wh, waistY]) + curveThrough(R) + L(Rin[0]) + curveThrough(Rin) + curveThrough([Rin[2], ...Lin.slice(1)]) + L(Lout[0]) + curveThrough(Lout) + ' Z';
  const line = { stroke: shade(fill, -0.45), strokeWidth: 1, fill: 'none', strokeLinecap: 'round' as const };
  return (
    <svg viewBox="0 0 100 140" width={size} role="img" aria-label={`${style} bottoms`}>
      <path d={d} fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={`M ${50 - wh + 0.3} ${waistY + 4.5} L ${50 + wh - 0.3} ${waistY + 4.5}`} {...line} />
      {denim && <><path d={`M 50 ${waistY + 4.5} Q 51 ${waistY + 16} 47 ${waistY + 20}`} {...line} /><path d={`M ${50 + wh - 1} ${waistY + 5} Q ${50 + wh - 6} ${waistY + 10} ${50 + wh - 10} ${waistY + 5}`} {...line} /><path d={`M ${50 - wh + 1} ${waistY + 5} Q ${50 - wh + 6} ${waistY + 10} ${50 - wh + 10} ${waistY + 5}`} {...line} /></>}
      {style === 'churidar' && [1, -1].map((s) => Array.from({ length: 6 }, (_, i) => <path key={`${s}${i}`} d={`M ${50 + s * (c - 4.5)} ${110 + i * 3.6} q ${s * 4.5} 2 ${s * 9} 0`} {...line} />))}
      {(style === 'patiala' || style === 'salwar') && <>{[1, -1].map((s) => <rect key={s} x={50 + s * c - p.ew / 2} y={hemY - 5} width={p.ew} height={5} fill={shade(fill, -0.25)} stroke={INK} strokeWidth={1} />)}{Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${40 + i * 5} ${waistY + 5} Q ${36 + i * 7} 50 ${38 + i * 6} ${crotch + 10}`} {...line} />)}</>}
      {style === 'dhoti' && [0, 1, 2].map((i) => <path key={i} d={`M ${36 + i * 4} ${waistY + 6} Q ${48 + i * 2} ${crotch - 6 + i * 4} ${62 - i * 2} ${crotch + 8 + i * 6}`} {...line} />)}
      {(style === 'sharara' || style === 'gharara') && <path d={`M ${50 + c - p.kw / 2 - 1} ${p.flareFrom} L ${50 + c + p.kw / 2 + 1} ${p.flareFrom} M ${50 - c - p.kw / 2 - 1} ${p.flareFrom} L ${50 - c + p.kw / 2 + 1} ${p.flareFrom}`} stroke={shade(fill, -0.4)} strokeWidth={2.4} />}
    </svg>
  );
}

// ---------- saree ----------
export type SareeStyle = { fabric: 'fluid' | 'stiff'; border?: 'light' | 'heavy'; pallu?: 'shoulder' | 'front' | 'narrow' | 'wide'; belt?: boolean; blouseSleeve?: Sleeve; blouseNeck?: Neck };

export function SareeArt({ s, fill = '#0f7c80', size }: { s: SareeStyle; fill?: string; size?: number }) {
  const fluid = s.fabric === 'fluid';
  const hemHalf = fluid ? 20 : 27;
  const border = shade(fill, -0.35), gold = '#d4a93c';
  const skirt = fluid
    ? `M 37 48 L 63 48 C 66 80 70 110 ${50 + hemHalf} 134 Q 50 138 ${50 - hemHalf} 134 C 30 110 34 80 37 48 Z`
    : `M 37 48 L 63 48 L ${50 + hemHalf} 134 L ${50 - hemHalf} 134 Z`;
  const palluWidth = s.pallu === 'narrow' ? 7 : s.pallu === 'wide' ? 17 : 12;
  const pallu = s.pallu === 'front'
    ? `M 34 16 L ${34 + palluWidth} 14 L ${36 + palluWidth} 120 L 32 122 Z`
    : `M 30 58 L ${30 + palluWidth * 0.9} 62 L 70 ${18 + palluWidth * 0.4} L 66 14 Z`;
  return (
    <svg viewBox="0 0 100 140" width={size} role="img" aria-label="saree drape">
      {s.pallu !== 'front' && <path d={`M 64 15 L ${64 + palluWidth * 0.9} 17 L ${80 + palluWidth * 0.4} 104 L 72 106 Z`} fill={shade(fill, -0.15)} stroke={INK} strokeWidth={1.3} strokeLinejoin="round" />}
      <path d={skirt} fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      {Array.from({ length: 5 }, (_, i) => { const x = 44 + i * 3; const xe = 50 + (i - 2) * (fluid ? 4 : 6.5); return <path key={i} d={fluid ? `M ${x} 64 Q ${x - 2} 100 ${xe} 133` : `M ${x} 62 L ${xe} 133`} stroke={border} strokeWidth={1} fill="none" />; })}
      <path d={fluid ? `M ${50 - hemHalf + 1} ${134 - (s.border === 'heavy' ? 7 : 3)} Q 50 ${138 - (s.border === 'heavy' ? 7 : 3)} ${50 + hemHalf - 1} ${134 - (s.border === 'heavy' ? 7 : 3)}` : `M ${50 - hemHalf + 1} ${134 - (s.border === 'heavy' ? 8 : 3)} L ${50 + hemHalf - 1} ${134 - (s.border === 'heavy' ? 8 : 3)}`} stroke={gold} strokeWidth={s.border === 'heavy' ? 5 : 1.8} fill="none" />
      <GarmentArtInline spec={{ sil: 'fitted', neck: s.blouseNeck ?? 'scoop', sleeve: s.blouseSleeve ?? 'short', hem: 40 }} fill={shade(fill, -0.25)} />
      <path d={pallu} fill={shade(fill, 0.08)} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
      <path d={s.pallu === 'front' ? `M ${33 + palluWidth} 16 L ${35 + palluWidth} 119` : `M ${30 + palluWidth * 0.9 - 1.5} 60 L 68.5 ${17 + palluWidth * 0.4}`} stroke={gold} strokeWidth={s.border === 'heavy' ? 3 : 1.6} />
      {s.belt && <><path d="M 36 47 L 64 47 L 64 52 L 36 52 Z" fill={gold} stroke={INK} strokeWidth={1} /></>}
    </svg>
  );
}

/** A garment drawn inside another SVG (used for blouses and cholis). */
function GarmentArtInline({ spec, fill }: { spec: GarmentSpec; fill: string }) {
  return <>{renderGarmentShapes(spec, fill)}</>;
}

function renderGarmentShapes(spec: GarmentSpec, fill: string): ReactNode {
  const { sh, b } = dims(spec);
  const side = sidePoints(spec);
  const hem = spec.hem, hemR = side[side.length - 1];
  const leftSide = side.map(([x, y]) => [100 - x, y] as P).reverse();
  const n = neckline(spec.neck ?? 'round');
  const S: P = [50 + sh, SHY];
  const d = M(n.start) + n.d + L(S) + curveThrough([S, ...side]) + Q([50, hem + 1], [100 - hemR[0], hem]) + curveThrough([[100 - hemR[0], hem], ...leftSide.slice(1), [50 - sh, SHY]]) + L(n.start) + ' Z';
  const sl = sleevePath(spec, sh, b);
  const stroke = { stroke: INK, strokeWidth: 1.4, strokeLinejoin: 'round' as const };
  return <>{sl && <><path d={sl} fill={fill} {...stroke} /><path d={mirror(sl)} fill={fill} {...stroke} /></>}<path d={d} fill={fill} {...stroke} /></>;
}

// ---------- lehenga ----------
export type LehengaStyle = 'aLine' | 'flared' | 'mermaid' | 'panelled' | 'layered' | 'jacket' | 'empire' | 'longCholi' | 'ruffled';

export function LehengaArt({ style, fill = '#7a1f2b', size, cholSleeve = 'elbow' as Sleeve }: { style: LehengaStyle; fill?: string; size?: number; cholSleeve?: Sleeve }) {
  const top = style === 'empire' || style === 'longCholi' ? (style === 'empire' ? 42 : 50) : 46;
  const cholHem = style === 'longCholi' ? 49 : style === 'empire' ? 41 : 37;
  const half = style === 'flared' || style === 'ruffled' ? 44 : style === 'mermaid' ? 32 : 34;
  const skirt = style === 'mermaid'
    ? `M 37 ${top} L 63 ${top} C 70 70 66 96 62 104 Q 76 124 ${50 + half} 134 Q 50 138 ${50 - half} 134 Q 24 124 38 104 C 34 96 30 70 37 ${top} Z`
    : style === 'flared' || style === 'ruffled'
      ? `M 37 ${top} L 63 ${top} Q 84 90 ${50 + half} 132 ${Array.from({ length: 8 }, (_, i) => { const x = 50 + half - (i + 1) * (2 * half / 8); return `Q ${x + half / 8} ${i % 2 ? 136 : 140} ${x} 132`; }).join(' ')} Q 16 90 37 ${top} Z`
      : `M 37 ${top} L 63 ${top} L ${50 + half} 134 Q 50 138 ${50 - half} 134 Z`;
  const line = { stroke: shade(fill, -0.45), strokeWidth: 1, fill: 'none' };
  return (
    <svg viewBox="0 0 100 140" width={size} role="img" aria-label={`${style} lehenga`}>
      <path d={skirt} fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      {style === 'panelled' && Array.from({ length: 5 }, (_, i) => <path key={i} d={`M ${41 + i * 4.5} ${top + 1} L ${50 + (i - 2) * 15} 134`} {...line} />)}
      {(style === 'layered' || style === 'ruffled') && [74, 102].map((y) => <path key={y} d={`M ${50 - (13 + (y - top) * (half - 13) / (134 - top))} ${y} Q 50 ${y + 5} ${50 + 13 + (y - top) * (half - 13) / (134 - top)} ${y}`} {...line} />)}
      <path d={`M ${50 - half + 3} 128 Q 50 133 ${50 + half - 3} 128`} stroke="#d4a93c" strokeWidth={3} fill="none" />
      {renderGarmentShapes({ sil: 'fitted', neck: 'sweetheart', sleeve: cholSleeve, hem: cholHem }, shade(fill, 0.1))}
      {style === 'jacket' && <JacketPanels hem={118} b={15} sh={17} fill={shade(fill, -0.3)} />}
    </svg>
  );
}

// ---------- men's jackets ----------
export type JacketStyle = 'nehru' | 'bandhgala' | 'blazer' | 'overshirt' | 'nehruOpen';

export function JacketArt({ style, fill = '#1f2c55', size, under = '#efe6d8' }: { style: JacketStyle; fill?: string; size?: number; under?: string }) {
  const long = style === 'bandhgala';
  const sleeves: Sleeve = style === 'nehru' || style === 'nehruOpen' ? 'none' : 'full';
  if (style === 'nehru' || style === 'nehruOpen') {
    return (
      <svg viewBox="0 0 100 140" width={size} role="img" aria-label="Nehru jacket">
        <GarmentInline under={under} />
        <path d={style === 'nehruOpen'
          ? 'M 45 9 L 30 17 L 31 34 L 32 74 L 46 74 L 46 30 Z M 55 9 L 70 17 L 69 34 L 68 74 L 54 74 L 54 30 Z'
          : 'M 45 9 L 30 17 L 31 34 L 32 74 L 68 74 L 69 34 L 70 17 L 55 9 Q 50 16 45 9 Z'} fill={fill} stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
        <path d="M 45 9 L 45 6 Q 50 5 55 6 L 55 9" fill={fill} stroke={INK} strokeWidth={1.2} />
        {style === 'nehru' && <><path d="M 50 14 L 50 74" stroke={shade(fill, 0.4)} strokeWidth={0.9} />{[22, 32, 42, 52, 62].map((y) => <circle key={y} cx={51.5} cy={y} r={1.1} fill="#d4a93c" />)}</>}
        <path d="M 36 56 l 8 0 M 56 30 l 7 0" stroke={shade(fill, 0.4)} strokeWidth={1.1} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 140" width={size} role="img" aria-label={`${style}`}>
      <GarmentInline under={under} short={style === 'blazer' || style === 'overshirt'} />
      {renderGarmentShapes({ sil: 'straight', neck: style === 'bandhgala' ? 'mandarin' : 'deepV', sleeve: sleeves, hem: long ? 82 : 74, male: true }, fill)}
      {style === 'bandhgala' && <><path d="M 45 12 L 45 9 Q 50 8 55 9 L 55 12" fill={fill} stroke={INK} strokeWidth={1.2} /><path d="M 50 16 L 50 82" stroke={shade(fill, 0.4)} strokeWidth={0.9} />{[22, 31, 40, 49, 58, 67].map((y) => <circle key={y} cx={51.5} cy={y} r={1.1} fill="#d4a93c" />)}</>}
      {style === 'blazer' && <><path d="M 43 12 L 50 34 L 46 36 L 40 22 Z M 57 12 L 50 34 L 54 36 L 60 22 Z" fill={shade(fill, -0.2)} stroke={INK} strokeWidth={1} /><circle cx={51} cy={50} r={1.3} fill={INK} /><circle cx={51} cy={60} r={1.3} fill={INK} /></>}
      {style === 'overshirt' && <><path d="M 44 11 L 50 22 L 44.5 24 L 41 13 Z M 56 11 L 50 22 L 55.5 24 L 59 13 Z" fill={shade(fill, 0.15)} stroke={INK} strokeWidth={1} /><path d="M 56 30 l 8 0 l 0 7 l -8 0 Z M 36 30 l 8 0 l 0 7 l -8 0 Z" stroke={shade(fill, -0.4)} strokeWidth={1} fill="none" /></>}
    </svg>
  );
}

function GarmentInline({ under, short }: { under: string; short?: boolean }) {
  return <>{renderGarmentShapes({ sil: 'straight', neck: 'crew', sleeve: 'full', hem: short ? 76 : 100, male: true }, under)}</>;
}
