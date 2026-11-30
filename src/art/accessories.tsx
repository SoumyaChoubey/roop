// Glasses frames and earrings.
import type { ReactNode } from 'react';

const INK = '#2b2520';

export type Frame =
  | 'rectangle' | 'square' | 'round' | 'oval' | 'catEye' | 'aviator' | 'wayfarer' | 'browline' | 'rimless'
  | 'oversized' | 'narrow' | 'heavySquare' | 'bottomHeavy' | 'clear' | 'heavyTop';

/** One lens in local coordinates, centred at 0,0, with +x pointing away from the nose. */
function lens(frame: Frame): ReactNode {
  const tint = 'rgba(120, 170, 175, 0.18)';
  const common = { fill: tint, stroke: INK, strokeWidth: 2.4, strokeLinejoin: 'round' as const };
  switch (frame) {
    case 'rectangle': return <rect x={-19} y={-10} width={38} height={21} rx={5} {...common} />;
    case 'narrow': return <rect x={-19} y={-6.5} width={38} height={13} rx={4} {...common} />;
    case 'square': return <rect x={-16} y={-14} width={32} height={29} rx={5} {...common} />;
    case 'heavySquare': return <rect x={-16} y={-14} width={32} height={29} rx={3} {...common} strokeWidth={5} />;
    case 'round': return <circle r={16} {...common} />;
    case 'oval': return <ellipse rx={19} ry={13} {...common} />;
    case 'oversized': return <rect x={-22} y={-17} width={44} height={34} rx={10} {...common} />;
    case 'catEye': return <path d="M -18 -6 Q -6 -12 12 -12 Q 21 -13 22 -17 Q 23 -4 16 6 Q 8 13 -4 12 Q -17 10 -18 -6 Z" {...common} />;
    case 'aviator': return <path d="M -19 -11 L 19 -11 Q 22 2 14 10 Q 4 16 -7 14 Q -18 10 -19 -2 Z" {...common} strokeWidth={1.8} />;
    case 'wayfarer': return <path d="M -19 -12 L 20 -13 Q 21 -12 20 -8 L 15 10 Q 14 12 11 12 L -12 11 Q -15 11 -16 8 Z" {...common} strokeWidth={3.4} />;
    case 'browline': return (<g><path d="M -19 3 Q -17 12 0 12 Q 17 12 19 3" fill="none" stroke={INK} strokeWidth={1.4} /><path d="M -20 -10 Q 0 -14 20 -10 L 20 -1 Q 0 -5 -20 -1 Z" fill={INK} /><ellipse rx={19} ry={11} fill={tint} stroke="none" /></g>);
    case 'heavyTop': return (<g><rect x={-19} y={-10} width={38} height={21} rx={5} {...common} strokeWidth={1.4} /><path d="M -20 -10 Q 0 -16 20 -10" stroke={INK} strokeWidth={6} fill="none" /></g>);
    case 'bottomHeavy': return (<g><rect x={-19} y={-10} width={38} height={21} rx={5} {...common} strokeWidth={1.2} /><path d="M -19 6 Q -18 11 -12 11 L 12 11 Q 18 11 19 6" stroke={INK} strokeWidth={5} fill="none" /></g>);
    case 'rimless': return (<g><rect x={-19} y={-11} width={38} height={22} rx={8} fill={tint} stroke={INK} strokeWidth={1} strokeDasharray="2 2" /><circle cx={-19} cy={-6} r={1.8} fill={INK} /><circle cx={19} cy={-6} r={1.8} fill={INK} /></g>);
    case 'clear': return <rect x={-19} y={-10} width={38} height={21} rx={6} fill="rgba(240,236,230,0.6)" stroke="#b8afa4" strokeWidth={3} />;
  }
}

export function GlassesArt({ frame, size }: { frame: Frame; size?: number }) {
  return (
    <svg viewBox="0 0 120 56" width={size} role="img" aria-label={`${frame} glasses`}>
      <path d="M 52 24 Q 60 17 68 24" stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d="M 13 21 L 3 19 M 107 21 L 117 19" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
      <g transform="translate(33 28) scale(-1 1)">{lens(frame)}</g>
      <g transform="translate(87 28)">{lens(frame)}</g>
    </svg>
  );
}

export type Earring =
  | 'stud' | 'hoop' | 'smallHoop' | 'jhumka' | 'longJhumka' | 'shortJhumka' | 'chandbali' | 'teardrop' | 'linear'
  | 'chandelier' | 'geometric' | 'cluster' | 'earCuff';

export const METAL: Record<string, { fill: string; dark: string }> = {
  gold: { fill: '#d4a93c', dark: '#8a6a1c' },
  silver: { fill: '#c9ccd2', dark: '#6b7079' },
  rose: { fill: '#d8a08f', dark: '#8c5a4d' },
};

export function metalFor(metals: string[] | undefined) {
  const m = (metals?.[0] ?? 'gold').toLowerCase();
  return m.includes('rose') ? METAL.rose : m.includes('silver') || m.includes('platinum') || m.includes('white gold') ? METAL.silver : METAL.gold;
}

export function EarringArt({ type, metal = METAL.gold, size }: { type: Earring; metal?: { fill: string; dark: string }; size?: number }) {
  const m = { fill: metal.fill, stroke: metal.dark, strokeWidth: 1.3 };
  const stud = <circle cx={30} cy={12} r={5} {...m} />;
  const beads = (y: number, x1: number, x2: number, step = 4) => Array.from({ length: Math.floor((x2 - x1) / step) + 1 }, (_, i) => <circle key={i} cx={x1 + i * step} cy={y} r={1.6} {...m} />);
  const art: Record<Earring, ReactNode> = {
    stud: <><circle cx={30} cy={22} r={9} {...m} /><circle cx={30} cy={22} r={4} fill={metal.dark} /></>,
    hoop: <><circle cx={30} cy={40} r={20} fill="none" stroke={metal.dark} strokeWidth={4.4} /><circle cx={30} cy={40} r={20} fill="none" stroke={metal.fill} strokeWidth={2.6} /></>,
    smallHoop: <><circle cx={30} cy={26} r={11} fill="none" stroke={metal.dark} strokeWidth={4.4} /><circle cx={30} cy={26} r={11} fill="none" stroke={metal.fill} strokeWidth={2.6} /></>,
    jhumka: <>{stud}<path d="M 30 17 L 30 26" stroke={metal.dark} strokeWidth={1.4} /><path d="M 15 50 Q 15 26 30 26 Q 45 26 45 50 Z" {...m} /><path d="M 18 44 L 42 44" stroke={metal.dark} strokeWidth={1} />{beads(53, 16, 44)}</>,
    shortJhumka: <>{stud}<path d="M 19 38 Q 19 20 30 20 Q 41 20 41 38 Z" {...m} />{beads(41, 20, 40)}</>,
    longJhumka: <>{stud}<path d="M 30 17 L 30 44" stroke={metal.dark} strokeWidth={1.4} strokeDasharray="2 1.5" /><circle cx={30} cy={30} r={3} {...m} /><path d="M 18 66 Q 18 44 30 44 Q 42 44 42 66 Z" {...m} />{beads(69, 19, 41)}</>,
    chandbali: <>{stud}<path d="M 30 17 L 30 26" stroke={metal.dark} strokeWidth={1.4} /><path d="M 10 28 Q 30 78 50 28 Q 30 52 10 28 Z" {...m} />{[0.15, 0.3, 0.5, 0.7, 0.85].map((t) => <circle key={t} cx={10 + 40 * t} cy={28 + 50 * 4 * t * (1 - t) * 0.5 + 6} r={1.8} {...m} />)}</>,
    teardrop: <>{stud}<path d="M 30 17 L 30 30" stroke={metal.dark} strokeWidth={1.4} /><path d="M 30 30 Q 43 48 30 62 Q 17 48 30 30 Z" {...m} /></>,
    linear: <>{stud}<path d="M 30 17 L 30 76" stroke={metal.dark} strokeWidth={1.6} />{[34, 48, 62].map((y) => <rect key={y} x={27} y={y} width={6} height={4} rx={1} {...m} />)}<path d="M 30 76 L 26 82 L 30 88 L 34 82 Z" {...m} /></>,
    chandelier: <>{stud}<path d="M 30 17 L 30 24 M 14 28 Q 30 20 46 28" stroke={metal.dark} strokeWidth={1.4} fill="none" />{[14, 22, 30, 38, 46].map((x, i) => <g key={x}><path d={`M ${x} 28 L ${x} ${44 + (i === 2 ? 14 : i % 2 ? 8 : 0)}`} stroke={metal.dark} strokeWidth={1} /><path d={`M ${x} ${44 + (i === 2 ? 14 : i % 2 ? 8 : 0)} q 4 6 0 10 q -4 -4 0 -10 Z`} {...m} /></g>)}</>,
    geometric: <>{stud}<path d="M 30 17 L 30 26" stroke={metal.dark} strokeWidth={1.4} /><path d="M 30 26 L 46 54 L 14 54 Z" {...m} /><path d="M 30 34 L 39 50 L 21 50 Z" fill="none" stroke={metal.dark} strokeWidth={1} /></>,
    cluster: <>{[[30, 20, 5], [22, 26, 3.5], [38, 26, 3.5], [30, 31, 3.5], [24, 16, 2.5], [36, 16, 2.5]].map(([x, y, r]) => <circle key={`${x}${y}`} cx={x} cy={y} r={r} {...m} />)}</>,
    earCuff: <><path d="M 20 10 Q 44 12 44 36 Q 44 58 24 62" fill="none" stroke={metal.dark} strokeWidth={4.4} strokeLinecap="round" /><path d="M 20 10 Q 44 12 44 36 Q 44 58 24 62" fill="none" stroke={metal.fill} strokeWidth={2.6} strokeLinecap="round" /></>,
  };
  return <svg viewBox="0 0 60 90" width={size} role="img" aria-label={`${type} earrings`}>{art[type]}</svg>;
}
