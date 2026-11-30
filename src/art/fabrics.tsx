// Fabric swatches: a piece of cloth with a soft fold, textured per fabric, tinted in the palette colour.
import { useId, type ReactNode } from 'react';
import type { FabricId } from '../rules/fabrics';
import { safeId, shade } from './path';

const INK = '#2b2520';
const GOLD = '#d4a93c';

export function FabricSwatch({ id, color, size }: { id: FabricId; color: string; size?: number }) {
  const uid = safeId(useId());
  const dark = shade(color, -0.35), light = shade(color, 0.45), lighter = shade(color, 0.7);
  const cloth = 'M 8 10 Q 50 4 92 10 L 92 74 Q 78 92 60 84 Q 42 76 26 90 Q 14 98 8 88 Z';
  const sheer = id === 'chiffon' || id === 'organza' || id === 'tissue' || id === 'chanderi';
  const lines = (n: number, f: (i: number) => ReactNode) => Array.from({ length: n }, (_, i) => f(i));
  let texture: ReactNode = null;
  let sheen: 'none' | 'soft' | 'high' = 'none';

  switch (id) {
    case 'chiffon':
      texture = <><path d="M 8 30 Q 40 18 92 34 L 92 74 Q 60 70 8 80 Z" fill={color} opacity={0.35} /><path d="M 30 10 Q 36 50 28 92 M 60 10 Q 66 46 58 84" stroke={dark} strokeWidth={0.8} fill="none" opacity={0.4} /></>; sheen = 'soft'; break;
    case 'georgette':
      texture = lines(40, (i) => <path key={i} d={`M ${(i % 8) * 12 + 6} ${Math.floor(i / 8) * 18 + 14} q 3 -2 6 0 t 6 0`} stroke={dark} strokeWidth={0.8} fill="none" opacity={0.45} />); break;
    case 'crepe':
      texture = lines(140, (i) => <circle key={i} cx={8 + ((i * 37) % 84)} cy={10 + ((i * 53) % 82)} r={0.9} fill={dark} opacity={0.35} />); break;
    case 'silk': case 'cottonSilk': sheen = id === 'silk' ? 'high' : 'soft'; break;
    case 'satin': sheen = 'high'; texture = <path d="M 8 40 Q 50 30 92 52" stroke="#fff" strokeWidth={5} opacity={0.35} fill="none" />; break;
    case 'organza':
      texture = <><path d="M 8 22 L 70 12 L 92 40 L 40 60 Z" fill={light} opacity={0.5} stroke={dark} strokeWidth={0.6} /><path d="M 20 60 L 80 50 L 70 80 Z" fill={light} opacity={0.4} /></>; sheen = 'soft'; break;
    case 'tissue':
      texture = <>{lines(30, (i) => <circle key={i} cx={10 + ((i * 29) % 80)} cy={12 + ((i * 41) % 76)} r={0.9} fill={GOLD} />)}<path d="M 8 30 L 92 18" stroke={GOLD} strokeWidth={1.4} opacity={0.6} /></>; sheen = 'high'; break;
    case 'chanderi':
      texture = <>{lines(12, (i) => <g key={i} transform={`translate(${18 + (i % 4) * 20} ${22 + Math.floor(i / 4) * 22})`}><circle r={2.2} fill={GOLD} /><circle r={0.9} fill={lighter} /></g>)}<path d="M 8 80 Q 30 70 52 80" stroke={GOLD} strokeWidth={2.4} fill="none" /></>; sheen = 'soft'; break;
    case 'mul':
      texture = <>{lines(18, (i) => <line key={`h${i}`} x1={8} x2={92} y1={12 + i * 4.6} y2={12 + i * 4.6} stroke={dark} strokeWidth={0.35} opacity={0.35} />)}{lines(18, (i) => <line key={`v${i}`} y1={8} y2={96} x1={10 + i * 4.6} x2={10 + i * 4.6} stroke={dark} strokeWidth={0.35} opacity={0.35} />)}</>; break;
    case 'linen': case 'rawSilk':
      texture = lines(22, (i) => <path key={i} d={`M 8 ${12 + i * 3.8} L ${20 + ((i * 17) % 30)} ${12 + i * 3.8} M ${34 + ((i * 13) % 20)} ${12 + i * 3.8} L ${60 + ((i * 7) % 30)} ${12 + i * 3.8}`} stroke={i % 3 ? dark : light} strokeWidth={i % 4 ? 0.7 : 1.6} opacity={0.5} />); sheen = id === 'rawSilk' ? 'soft' : 'none'; break;
    case 'khadi':
      texture = <>{lines(14, (i) => <line key={`h${i}`} x1={8} x2={92} y1={12 + i * 6 + (i % 2)} y2={12 + i * 6} stroke={dark} strokeWidth={i % 3 ? 0.8 : 1.6} opacity={0.4} />)}{lines(14, (i) => <line key={`v${i}`} y1={8} y2={96} x1={10 + i * 6} x2={10 + i * 6 + (i % 2)} stroke={dark} strokeWidth={i % 4 ? 0.8 : 1.6} opacity={0.4} />)}</>; break;
    case 'rayon': texture = <path d="M 20 10 Q 30 50 18 92 M 48 8 Q 56 46 46 84 M 76 10 Q 82 40 74 78" stroke={dark} strokeWidth={1} fill="none" opacity={0.3} />; break;
    case 'jersey':
      texture = lines(70, (i) => <path key={i} d={`M ${10 + (i % 10) * 8.2} ${12 + Math.floor(i / 10) * 11} l 2 4 l 2 -4`} stroke={dark} strokeWidth={0.8} fill="none" opacity={0.5} />); break;
    case 'denim':
      texture = lines(40, (i) => <line key={i} x1={8 + i * 4 - 40} y1={96} x2={8 + i * 4} y2={8} stroke={light} strokeWidth={0.8} opacity={0.4} />); break;
    case 'velvet': sheen = 'high'; texture = <ellipse cx={40} cy={40} rx={34} ry={22} fill={lighter} opacity={0.18} />; break;
    case 'brocade':
      texture = lines(9, (i) => <g key={i} transform={`translate(${22 + (i % 3) * 28} ${24 + Math.floor(i / 3) * 24})`}><path d="M 0 -8 Q 7 -2 0 8 Q -7 -2 0 -8 Z" fill={GOLD} opacity={0.85} /><circle r={1.6} fill={dark} /></g>); sheen = 'soft'; break;
    case 'kanjeevaram':
      texture = <><path d="M 8 62 L 92 56 L 92 74 Q 78 92 60 84 Q 42 76 26 90 Q 14 98 8 88 Z" fill={GOLD} opacity={0.9} />{lines(6, (i) => <path key={i} d={`M ${16 + i * 13} 64 l 4 6 l 4 -6`} stroke={dark} strokeWidth={1.2} fill="none" />)}{lines(5, (i) => <line key={`c${i}`} x1={8} x2={92} y1={16 + i * 9} y2={16 + i * 9} stroke={GOLD} strokeWidth={0.6} opacity={0.6} />)}</>; sheen = 'high'; break;
    case 'lace':
      texture = lines(16, (i) => <g key={i} transform={`translate(${18 + (i % 4) * 20} ${18 + Math.floor(i / 4) * 18})`}><circle r={5.5} fill="none" stroke={lighter} strokeWidth={1.2} /><circle r={1.8} fill={lighter} /></g>); break;
    case 'ikat':
      texture = lines(4, (i) => <path key={i} d={`M 8 ${24 + i * 18} l 10 -8 l 10 8 l 10 -8 l 10 8 l 10 -8 l 10 8 l 10 -8 l 10 8`} stroke={lighter} strokeWidth={5} fill="none" opacity={0.75} strokeLinejoin="round" style={{ filter: `url(#blur${uid})` }} />); break;
    case 'blockPrint':
      texture = lines(16, (i) => <g key={i} transform={`translate(${18 + (i % 4) * 20} ${18 + Math.floor(i / 4) * 18})`}><path d="M 0 -5 L 5 0 L 0 5 L -5 0 Z" fill={lighter} /><circle r={1.4} fill={dark} /></g>); break;
    case 'wool':
      texture = <>{lines(120, (i) => <line key={i} x1={8 + ((i * 37) % 84)} y1={10 + ((i * 53) % 80)} x2={10 + ((i * 37) % 84)} y2={11 + ((i * 53) % 80)} stroke={light} strokeWidth={1.4} opacity={0.5} strokeLinecap="round" />)}{lines(10, (i) => <line key={`f${i}`} x1={14 + i * 8} y1={92 - (i % 3) * 3} x2={14 + i * 8} y2={99} stroke={color} strokeWidth={1.4} />)}</>; break;
  }

  return (
    <svg viewBox="0 0 100 100" width={size} role="img" aria-label={`${id} fabric`}>
      <defs>
        <clipPath id={`c${uid}`}><path d={cloth} /></clipPath>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0} />
          <stop offset="0.42" stopColor="#fff" stopOpacity={sheen === 'high' ? 0.55 : sheen === 'soft' ? 0.25 : 0} />
          <stop offset="0.6" stopColor="#fff" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.12} />
        </linearGradient>
        <filter id={`blur${uid}`}><feGaussianBlur stdDeviation={1.1} /></filter>
      </defs>
      <path d={cloth} fill={id === 'denim' ? '#3d5f8f' : color} opacity={sheer ? 0.72 : 1} />
      <g clipPath={`url(#c${uid})`}>
        {texture}
        <rect x={0} y={0} width={100} height={100} fill={`url(#g${uid})`} />
        <path d="M 8 60 Q 40 52 92 66" stroke={dark} strokeWidth={1} fill="none" opacity={0.25} />
      </g>
      <path d={cloth} fill="none" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
    </svg>
  );
}
