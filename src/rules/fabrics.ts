// Fabrics and textures: scored against body shape, colouring, climate and occasion.
// A first draft for stylist review. Each score has a human reason so the advice can explain itself.
import type { BodyShape, Styling } from '../lib/body';
import type { Contrast, Depth, Undertone } from '../lib/skin';
import type { Climate, Occasion } from './context';

export type FabricId =
  | 'chiffon' | 'georgette' | 'crepe' | 'silk' | 'satin' | 'organza' | 'tissue' | 'chanderi' | 'mul' | 'linen' | 'khadi'
  | 'cottonSilk' | 'rayon' | 'jersey' | 'denim' | 'velvet' | 'brocade' | 'kanjeevaram' | 'rawSilk' | 'lace' | 'ikat' | 'blockPrint' | 'wool';

export type Fabric = {
  id: FabricId; name: string; aka?: string;
  drape: 'fluid' | 'soft' | 'crisp' | 'structured'; sheen: 'matte' | 'soft' | 'high'; weight: 'sheer' | 'light' | 'medium' | 'heavy';
  texture: 'smooth' | 'slub' | 'crinkle' | 'pile' | 'motif' | 'knit' | 'print';
  climates: Climate[]; occasions: Occasion[]; use: string; menswear?: boolean;
};

export const FABRICS: Fabric[] = [
  { id: 'chiffon', name: 'Chiffon', drape: 'fluid', sheen: 'soft', weight: 'sheer', texture: 'smooth', climates: ['dry', 'moderate', 'humid'], occasions: ['party', 'festive', 'wedding'], use: 'sarees, dupattas, flowy tops' },
  { id: 'georgette', name: 'Georgette', drape: 'fluid', sheen: 'matte', weight: 'light', texture: 'crinkle', climates: ['dry', 'moderate'], occasions: ['festive', 'party', 'work'], use: 'sarees, anarkalis, kurta sets' },
  { id: 'crepe', name: 'Crepe', drape: 'fluid', sheen: 'matte', weight: 'medium', texture: 'crinkle', climates: ['moderate', 'dry', 'cold'], occasions: ['work', 'party', 'daily'], use: 'kurtas, trousers, dresses', menswear: true },
  { id: 'silk', name: 'Pure silk', aka: 'mulberry silk', drape: 'soft', sheen: 'high', weight: 'light', texture: 'smooth', climates: ['moderate', 'dry', 'cold'], occasions: ['festive', 'wedding', 'party'], use: 'sarees, blouses, kurtas', menswear: true },
  { id: 'satin', name: 'Satin', drape: 'fluid', sheen: 'high', weight: 'medium', texture: 'smooth', climates: ['moderate', 'cold'], occasions: ['party', 'wedding'], use: 'blouses, slip dresses, shirts', menswear: true },
  { id: 'organza', name: 'Organza', drape: 'crisp', sheen: 'soft', weight: 'sheer', texture: 'smooth', climates: ['moderate', 'dry'], occasions: ['festive', 'wedding', 'party'], use: 'sarees, dupattas, sleeves, lehenga layers' },
  { id: 'tissue', name: 'Tissue', aka: 'zari-woven sheer', drape: 'crisp', sheen: 'high', weight: 'sheer', texture: 'smooth', climates: ['moderate', 'dry'], occasions: ['wedding', 'festive'], use: 'sarees, lehengas, dupattas' },
  { id: 'chanderi', name: 'Chanderi', drape: 'soft', sheen: 'soft', weight: 'light', texture: 'motif', climates: ['humid', 'dry', 'moderate'], occasions: ['work', 'festive', 'daily'], use: 'kurtas, sarees, dupattas', menswear: true },
  { id: 'mul', name: 'Mul cotton', aka: 'mulmul', drape: 'soft', sheen: 'matte', weight: 'light', texture: 'smooth', climates: ['humid', 'dry', 'moderate'], occasions: ['daily', 'work'], use: 'everyday kurtas, sarees, co-ords' },
  { id: 'linen', name: 'Linen', drape: 'crisp', sheen: 'matte', weight: 'light', texture: 'slub', climates: ['humid', 'dry', 'moderate'], occasions: ['work', 'daily'], use: 'shirts, kurtas, trousers, sarees', menswear: true },
  { id: 'khadi', name: 'Khadi', drape: 'crisp', sheen: 'matte', weight: 'medium', texture: 'slub', climates: ['humid', 'dry', 'moderate', 'cold'], occasions: ['daily', 'work'], use: 'kurtas, Nehru jackets, sarees', menswear: true },
  { id: 'cottonSilk', name: 'Cotton silk', drape: 'soft', sheen: 'soft', weight: 'light', texture: 'smooth', climates: ['humid', 'dry', 'moderate'], occasions: ['work', 'festive'], use: 'office kurtas, sarees, shirts', menswear: true },
  { id: 'rayon', name: 'Rayon', aka: 'viscose', drape: 'fluid', sheen: 'matte', weight: 'light', texture: 'smooth', climates: ['dry', 'moderate'], occasions: ['daily', 'work'], use: 'kurtas, palazzos, dresses' },
  { id: 'jersey', name: 'Jersey knit', drape: 'fluid', sheen: 'matte', weight: 'medium', texture: 'knit', climates: ['moderate', 'cold'], occasions: ['daily', 'work'], use: 'tops, wrap dresses, tees', menswear: true },
  { id: 'denim', name: 'Denim', drape: 'structured', sheen: 'matte', weight: 'heavy', texture: 'smooth', climates: ['moderate', 'cold', 'dry'], occasions: ['daily'], use: 'jeans, jackets, shirts', menswear: true },
  { id: 'velvet', name: 'Velvet', drape: 'soft', sheen: 'high', weight: 'heavy', texture: 'pile', climates: ['cold'], occasions: ['wedding', 'festive', 'party'], use: 'blouses, lehengas, bandhgalas, shawls', menswear: true },
  { id: 'brocade', name: 'Brocade', aka: 'Banarasi', drape: 'structured', sheen: 'high', weight: 'heavy', texture: 'motif', climates: ['moderate', 'cold', 'dry'], occasions: ['wedding', 'festive'], use: 'blouses, lehengas, Nehru jackets', menswear: true },
  { id: 'kanjeevaram', name: 'Kanjeevaram silk', drape: 'structured', sheen: 'high', weight: 'heavy', texture: 'motif', climates: ['moderate', 'dry', 'cold'], occasions: ['wedding', 'festive'], use: 'sarees, pavadai, lehengas' },
  { id: 'rawSilk', name: 'Raw silk', aka: 'tussar', drape: 'crisp', sheen: 'soft', weight: 'medium', texture: 'slub', climates: ['moderate', 'dry', 'cold'], occasions: ['festive', 'wedding', 'work'], use: 'kurtas, sarees, bandhgalas, jackets', menswear: true },
  { id: 'lace', name: 'Lace', drape: 'soft', sheen: 'matte', weight: 'light', texture: 'motif', climates: ['moderate', 'dry'], occasions: ['party', 'festive'], use: 'yokes, sleeves, borders' },
  { id: 'ikat', name: 'Ikat handloom', drape: 'soft', sheen: 'matte', weight: 'light', texture: 'print', climates: ['humid', 'dry', 'moderate'], occasions: ['work', 'daily', 'festive'], use: 'kurtas, sarees, shirts', menswear: true },
  { id: 'blockPrint', name: 'Block print cotton', aka: 'Ajrakh, Bagru, Sanganeri', drape: 'soft', sheen: 'matte', weight: 'light', texture: 'print', climates: ['humid', 'dry', 'moderate'], occasions: ['daily', 'work'], use: 'kurtas, co-ords, dresses', menswear: true },
  { id: 'wool', name: 'Wool & pashmina', drape: 'soft', sheen: 'matte', weight: 'heavy', texture: 'smooth', climates: ['cold'], occasions: ['work', 'festive', 'daily'], use: 'shawls, jackets, overcoats, stoles', menswear: true },
];

export type FabricPick = { fabric: Fabric; score: number; why: string; use: string };
type Input = { styling: Styling; body: BodyShape | null; depth: Depth | null; undertone: Undertone | null; contrast: Contrast | null; climate: Climate; occasions: Occasion[] };

export function fabricAdvice(p: Input): { great: FabricPick[]; skip: FabricPick[] } {
  const scored = FABRICS.filter((f) => p.styling === 'women' || f.menswear).map((f) => {
    const reasons: [number, string][] = [];
    const add = (n: number, why: string) => reasons.push([n, why]);

    // Body shape: where structure and sheen help, and where fluid, matte fabric keeps lines clean.
    switch (p.body) {
      case 'hourglass':
        if (f.drape === 'fluid' || f.texture === 'knit') add(2, 'Drapes over your curves instead of hiding them');
        if (f.weight === 'heavy' && f.drape === 'structured') add(-1.5, 'Stiff, heavy fabric hides your waist');
        break;
      case 'pear':
        if (f.drape === 'fluid' && f.sheen !== 'high' && f.texture !== 'knit') add(2, 'Falls smoothly over the hips; great for skirts, palazzos and saree pleats');
        if (f.texture === 'knit') add(-1.2, 'Clingy knits hug the hips');
        if (f.texture === 'motif' || f.sheen === 'high') add(0.8, 'Use it up top, for blouses, yokes and dupattas, to draw the eye up');
        if (f.drape === 'crisp' && f.weight === 'sheer') add(-1.5, 'Stiff sheer fabric puffs out at the hips');
        if (f.id === 'satin') add(-1, 'High shine on bottoms adds volume at the hips');
        break;
      case 'apple':
        if (f.drape === 'fluid' && f.sheen === 'matte') add(2.2, 'Matte, fluid fabric skims the middle without clinging');
        if (f.texture === 'knit') add(-1.5, 'Clingy knits draw focus to the middle');
        if (f.sheen === 'high' && f.drape !== 'fluid') add(-1, 'Shine and stiffness add bulk through the middle');
        break;
      case 'rectangle':
        if (f.drape === 'crisp' || f.drape === 'structured' || f.texture === 'motif' || f.texture === 'slub') add(2, 'Texture and body build shape and curves');
        if (f.texture === 'knit') add(-0.8, 'Thin knits show a straight line');
        break;
      case 'invertedTriangle':
        if (f.drape === 'fluid' && f.sheen === 'matte') add(1.6, 'Smooth and matte up top keeps your shoulders calm');
        if (f.drape === 'crisp' || f.texture === 'motif') add(0.8, 'Use it below, in skirts, lehengas and sharara, to add volume at the hem');
        if (f.drape === 'structured' && f.sheen === 'high') add(-0.8, 'Stiff, shiny fabric on the shoulders widens them');
        break;
      case 'trapezoid':
        if (f.drape === 'crisp' || f.drape === 'soft') add(1.2, 'Holds a clean, tailored shape on your frame');
        break;
      case 'oval':
        if (f.sheen === 'matte' && (f.weight === 'medium' || f.weight === 'light') && f.texture !== 'knit') add(1.8, 'Matte, mid-weight fabric skims rather than clings');
        if (f.sheen === 'high' || f.texture === 'knit') add(-1.5, 'Shine and stretch knits highlight the middle');
        break;
      case 'triangle':
        if (f.drape === 'structured' || f.drape === 'crisp') add(1.4, 'Structure across the shoulders broadens the top');
        if (f.texture === 'knit') add(-1, 'Clingy knits emphasise the hips');
        break;
    }
    if (p.styling === 'men' && p.body === 'rectangle' && (f.texture === 'slub' || f.texture === 'motif')) add(0.8, 'Texture adds depth to a straight frame');

    // Colouring.
    if (p.contrast === 'high' && f.sheen === 'high') add(1, 'Your high contrast carries a strong sheen');
    else if (p.contrast === 'high' && (f.drape === 'crisp' || f.texture === 'slub' || f.texture === 'motif')) add(0.9, 'Your high contrast carries crisp, bold texture');
    if (p.contrast === 'low' && (f.texture === 'slub' || f.sheen === 'matte')) add(1, 'Soft, matte textures harmonise with your low contrast');
    if (p.contrast === 'low' && f.sheen === 'high') add(-0.8, 'High gloss can overpower soft colouring');
    if (p.depth === 'deep' && (f.texture === 'pile' || f.weight === 'heavy' || f.id === 'rawSilk')) add(1, 'Rich, deep textures look luxurious with your depth of colouring');
    if (p.depth === 'light' && (f.weight === 'sheer' || f.weight === 'light')) add(0.8, 'Light, airy fabrics echo your light colouring');
    if (p.depth === 'light' && f.weight === 'heavy' && f.sheen === 'high') add(-0.6, 'Heavy shine can overwhelm light colouring');
    if ((p.undertone === 'warm' || p.undertone === 'olive') && (f.id === 'rawSilk' || f.id === 'linen' || f.id === 'khadi' || f.id === 'kanjeevaram' || f.id === 'brocade')) add(0.7, 'Natural golden sheen and gold zari suit your warm undertone');
    if (p.undertone === 'cool' && (f.id === 'silk' || f.id === 'satin' || f.id === 'chiffon' || f.id === 'organza')) add(0.7, 'Cool, liquid sheen and silver zari suit your cool undertone');

    // Climate and occasion.
    if (f.climates.includes(p.climate)) add(1, p.climate === 'humid' ? 'Breathes in humid heat' : p.climate === 'cold' ? 'Warm for your winters' : 'Comfortable in your weather');
    else add(-1.4, p.climate === 'humid' ? 'Traps heat in humid weather' : p.climate === 'cold' ? 'Too light for your winters' : 'Not ideal for your weather');
    const occ = p.occasions.filter((o) => f.occasions.includes(o)).length;
    if (occ) add(0.5 * occ, `Right for your ${p.occasions.filter((o) => f.occasions.includes(o)).slice(0, 2).join(' and ')} wear`);

    const score = reasons.reduce((s, [n]) => s + n, 0);
    const best = [...reasons].sort((a, b) => b[0] - a[0])[0];
    const worst = [...reasons].sort((a, b) => a[0] - b[0])[0];
    return { fabric: f, score, why: score >= 0 ? best?.[1] ?? '' : worst?.[1] ?? '', use: f.use };
  });
  const sorted = [...scored].sort((a, b) => b.score - a.score);
  return { great: sorted.slice(0, 6), skip: sorted.filter((x) => x.score < 0).slice(-3).reverse() };
}
