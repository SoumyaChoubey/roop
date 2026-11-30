// One <Art> component for every illustration, plus artFor(): maps a rule tip to its illustrations
// by reading the tip's wording, so the rule tables stay plain text.
import type { Styling } from '../lib/body';
import type { FaceShape } from '../lib/face';
import type { Tip } from '../rules/types';
import { EarringArt, GlassesArt, METAL, type Earring, type Frame } from './accessories';
import { BottomsArt, GarmentArt, JacketArt, LehengaArt, SareeArt, type BottomStyle, type GarmentSpec, type JacketStyle, type LehengaStyle, type Rise, type SareeStyle } from './garments';
import { HairArt, type HairStyle } from './people';
import { shade } from './path';

export { FaceArt, BodyArt, HairArt } from './people';
export { GlassesArt, EarringArt, metalFor } from './accessories';

export type ArtSpec =
  | { k: 'glasses'; frame: Frame }
  | { k: 'earring'; type: Earring }
  | { k: 'hair'; style: HairStyle }
  | { k: 'garment'; spec: GarmentSpec; zoom?: 'neck'; label?: string }
  | { k: 'bottoms'; style: BottomStyle; rise?: Rise; denim?: boolean; tone?: 'dark' | 'light' }
  | { k: 'saree'; s: SareeStyle }
  | { k: 'lehenga'; style: LehengaStyle }
  | { k: 'jacket'; style: JacketStyle };

export type ArtTheme = { fill: string; metal?: { fill: string; dark: string }; skin?: string; faceShape?: FaceShape };

export function Art({ spec, theme, size }: { spec: ArtSpec; theme: ArtTheme; size?: number }) {
  switch (spec.k) {
    case 'glasses': return <GlassesArt frame={spec.frame} size={size} />;
    case 'earring': return <EarringArt type={spec.type} metal={theme.metal ?? METAL.gold} size={size} />;
    case 'hair': return <HairArt style={spec.style} faceShape={theme.faceShape} skin={theme.skin} size={size} />;
    case 'garment': return <GarmentArt spec={spec.spec} fill={theme.fill} size={size} zoom={spec.zoom} />;
    case 'bottoms': {
      const denim = spec.denim ? (spec.tone === 'light' ? '#8fb0d4' : spec.tone === 'dark' ? '#243b5e' : '#4a6e9c') : theme.fill;
      return <BottomsArt style={spec.style} rise={spec.rise} denim={spec.denim} fill={denim} size={size} />;
    }
    case 'saree': return <SareeArt s={spec.s} fill={theme.fill} size={size} />;
    case 'lehenga': return <LehengaArt style={spec.style} fill={theme.fill} size={size} />;
    case 'jacket': return <JacketArt style={spec.style} fill={shade(theme.fill, -0.15)} size={size} />;
  }
}

// ---------- tip → illustration ----------
const has = (s: string, ...words: string[]) => words.some((w) => s.includes(w));
const g = (spec: GarmentSpec): ArtSpec => ({ k: 'garment', spec });
const shirt = (fit: GarmentSpec['fit'], details: GarmentSpec['details'] = ['buttons']): ArtSpec => g({ sil: 'straight', male: true, neck: 'shirtCollar', sleeve: 'full', hem: 78, fit, details });
const tee = (fit: GarmentSpec['fit'], neck: GarmentSpec['neck'] = 'crew', details: GarmentSpec['details'] = []): ArtSpec => g({ sil: 'straight', male: true, neck, sleeve: 'short', hem: 72, fit, details });

function glasses(s: string): ArtSpec[] {
  const out: Frame[] = [];
  if (has(s, 'boxy', 'heavy square')) out.push('heavySquare');
  if (has(s, 'heavy top')) out.push('heavyTop');
  if (has(s, 'bottom-heavy')) out.push('bottomHeavy');
  if (has(s, 'rectangle', 'frames as wide')) out.push('rectangle');
  if (has(s, 'square') && !out.includes('heavySquare')) out.push('square');
  if (has(s, 'round')) out.push('round');
  if (has(s, 'oval')) out.push('oval');
  if (has(s, 'cat-eye')) out.push('catEye');
  if (has(s, 'aviator')) out.push('aviator');
  if (has(s, 'wayfarer')) out.push('wayfarer');
  if (has(s, 'browline')) out.push('browline');
  if (has(s, 'rimless', 'thin metal')) out.push('rimless');
  if (has(s, 'oversized', 'deep, tall')) out.push('oversized');
  if (has(s, 'narrow')) out.push('narrow');
  if (has(s, 'light colours', 'clear')) out.push('clear');
  return [...new Set(out)].map((frame) => ({ k: 'glasses', frame }));
}

function earrings(s: string): ArtSpec[] {
  const out: Earring[] = [];
  if (has(s, 'almost any')) out.push('stud', 'hoop', 'jhumka');
  if (has(s, 'jhumka')) out.push(has(s, 'long chain') ? 'longJhumka' : has(s, 'short jhumka') ? 'shortJhumka' : 'jhumka');
  if (has(s, 'chandbali')) out.push('chandbali');
  if (has(s, 'hoop')) out.push(has(s, 'small', 'soft') ? 'smallHoop' : 'hoop');
  if (has(s, 'stud')) out.push('stud');
  if (has(s, 'teardrop', 'drop earrings') || (has(s, 'drop') && !has(s, 'long', 'angular'))) out.push('teardrop');
  if (has(s, 'long drop', 'linear')) out.push('linear');
  if (has(s, 'chandelier')) out.push('chandelier');
  if (has(s, 'geometric', 'angular', 'diamond-shaped', 'square')) out.push('geometric');
  if (has(s, 'cluster')) out.push('cluster');
  if (has(s, 'ear cuff')) out.push('earCuff');
  if (has(s, 'wide, heavy', 'heavy pieces')) out.push('chandelier');
  return [...new Set(out)].map((type) => ({ k: 'earring', type }));
}

function hair(s: string, styling: Styling): ArtSpec[] {
  const out: HairStyle[] = [];
  if (styling === 'women') {
    if (has(s, 'most cuts')) out.push('longLayers', 'lob', 'pixie');
    if (has(s, 'long layers')) out.push('longLayers');
    if (has(s, 'blunt bob')) out.push('bluntBob');
    else if (has(s, 'chin-length', 'chin length')) out.push('chinBob');
    if (has(s, 'lob', 'shoulder-length', 'shoulder length')) out.push('lob');
    if (has(s, 'pixie')) out.push('pixie');
    if (has(s, 'side-swept', 'side fringe', 'side part')) out.push('sideFringe');
    if (has(s, 'curtain')) out.push('curtainBangs');
    if (has(s, 'wave', 'volume at the sides', 'volume at cheekbone')) out.push('waves');
    if (has(s, 'volume at the crown', 'height on top')) out.push('crownVolume');
    if (has(s, 'sleek', 'pulled-back')) out.push('sleekBack');
    if (has(s, 'blunt straight fringe', 'heavy fringe', 'a fringe')) out.push('bluntFringe');
    if (has(s, 'long, flat', 'flat, straight')) out.push('longFlat');
    if (has(s, 'behind the ears')) out.push('tuckedBehindEars');
    if (has(s, 'volume at the ends')) out.push('chinBob');
    if (has(s, 'centre or side part')) out.push('centrePart', 'sideFringe');
  } else {
    if (has(s, 'most cuts')) out.push('quiff', 'sidePart', 'crew');
    if (has(s, 'quiff', 'pompadour', 'height on top')) out.push('quiff');
    if (has(s, 'crew cut', 'buzz')) out.push('crew', 'buzz');
    if (has(s, 'side part')) out.push('sidePart');
    if (has(s, 'textured', 'fringe')) out.push('texturedFringe');
    if (has(s, 'longer sides', 'length at the sides')) out.push('longerSides');
    if (has(s, 'very short, tight sides', 'very short sides')) out.push('buzz');
    if (has(s, 'bowl')) out.push('bowl');
    if (has(s, 'full beard', 'full, rounded beard', 'fuller sides')) out.push('fullBeard');
    if (has(s, 'boxed', 'heavy, square beards', 'any beard')) out.push('boxedBeard');
    if (has(s, 'stubble')) out.push('stubble');
    if (has(s, 'point at the chin', 'pointed')) out.push('pointedBeard');
    if (has(s, 'goatee')) out.push('goatee');
  }
  return [...new Set(out)].map((style) => ({ k: 'hair', style }));
}

type NeckT = NonNullable<GarmentSpec['neck']>;
export const NECK_LABEL: Record<NeckT, string> = { round: 'Round', high: 'High neck', crew: 'Crew', v: 'V-neck', deepV: 'Deep V', u: 'U-neck', scoop: 'Scoop', sweetheart: 'Sweetheart', boat: 'Boat neck', square: 'Square', mandarin: 'Mandarin', shirtCollar: 'Collar', offShoulder: 'Off-shoulder', keyhole: 'Keyhole', halter: 'Halter' };
function necks(s: string): NeckT[] {
  const out: NeckT[] = [];
  if (has(s, 'deep v', 'plunging')) out.push('deepV');
  else if (has(s, 'v-neck', 'v neck', 'v and', ' v,', 'v-necks')) out.push('v');
  if (has(s, 'u-neck')) out.push('u');
  if (has(s, 'sweetheart')) out.push('sweetheart');
  if (has(s, 'boat')) out.push('boat');
  if (has(s, 'scoop')) out.push('scoop');
  if (has(s, 'square')) out.push('square');
  if (has(s, 'high round', 'high, tight', 'choker', 'high round neck')) out.push('high');
  if (has(s, 'collar') && !has(s, 'mandarin')) out.push('shirtCollar');
  if (has(s, 'mandarin')) out.push('mandarin');
  if (has(s, 'halter')) out.push('halter');
  if (has(s, 'off-shoulder')) out.push('offShoulder');
  return [...new Set(out)];
}

function womenTops(s: string): ArtSpec[] {
  const base = { sil: 'fitted' as const, neck: 'round' as const, sleeve: 'short' as const, hem: 68 };
  const out: ArtSpec[] = [];
  if (has(s, 'wrap')) out.push(g({ ...base, sil: 'wrap', neck: 'v', sleeve: 'threeQuarter', details: ['wrapLine', 'tie'] }));
  if (has(s, 'peplum', 'ruffle')) out.push(g({ ...base, sil: 'peplum', hem: 62 }));
  if (has(s, 'boxy', 'oversized', 'straight-cut')) out.push(g({ ...base, sil: 'boxy', hem: 70 }));
  if (has(s, 'crop')) out.push(g({ ...base, hem: 46 }));
  if (has(s, 'empire', 'flowy tunic')) out.push(g({ ...base, sil: 'empire', sleeve: 'elbow', hem: 80, details: ['empireSeam'] }));
  if (has(s, 'shrug', 'jacket')) out.push(g({ ...base, sleeve: 'none', hem: 66, details: ['jacket'] }));
  if (has(s, 'puff')) out.push(g({ ...base, neck: has(s, 'boat') ? 'boat' : 'square', sleeve: 'puff' }));
  if (has(s, 'raglan')) out.push(g({ ...base, neck: 'v', sleeve: 'raglan' }));
  if (has(s, 'belted', 'tucked', 'belts')) out.push(g({ ...base, details: ['belt'] }));
  if (has(s, 'bright', 'print')) out.push(g({ ...base, details: ['print'] }));
  if (has(s, 'clingy')) out.push(g({ ...base, sil: 'bodycon', hem: 66 }));
  if (has(s, 'widest part of the hip')) out.push(g({ ...base, sil: 'straight', hem: 66 }));
  if (has(s, 'simple shoulders', 'darker colours', 'fitted tops')) out.push(g({ ...base, sleeve: 'elbow' }));
  if (!out.length || has(s, 'neck')) for (const n of necks(s)) if (!has(s, 'puff')) out.push(g({ ...base, neck: n }));
  return out.slice(0, 3);
}

function jeans(s: string, styling: Styling): ArtSpec[] {
  const rise: Rise = has(s, 'high-rise', 'high rise', 'mid to high') ? 'high' : has(s, 'low-rise', 'low rise') ? 'low' : 'mid';
  const tone = has(s, 'dark') ? 'dark' : has(s, 'light') ? 'light' : undefined;
  const out: BottomStyle[] = [];
  if (styling === 'men') {
    if (has(s, 'slim-tapered', 'slim-straight', 'slim tapered')) out.push('trouserSlim');
    if (has(s, 'straight')) out.push('trouserStraight');
    if (has(s, 'relaxed')) out.push('trouserRelaxed');
    if (has(s, 'skinny')) out.push('skinny');
    return [...new Set(out)].map((style) => ({ k: 'bottoms', style, rise, denim: has(s, 'jean'), tone }));
  }
  if (has(s, 'straight')) out.push('straight');
  if (has(s, 'skinny')) out.push('skinny');
  if (has(s, 'bootcut')) out.push('bootcut');
  if (has(s, 'wide-leg', 'wide leg')) out.push('wideLeg');
  if (has(s, 'flared')) out.push('flared');
  if (has(s, 'mom')) out.push('mom');
  if (has(s, 'boyfriend')) out.push('boyfriend');
  if (has(s, 'cargo', 'pocket')) out.push('wideLeg');
  if (!out.length) out.push('straight');
  return [...new Set(out)].slice(0, 3).map((style) => ({ k: 'bottoms', style, rise, denim: true, tone }));
}

function dresses(s: string): ArtSpec[] {
  const base = { neck: 'v' as const, sleeve: 'short' as const, hem: 100 };
  const out: ArtSpec[] = [];
  if (has(s, 'wrap')) out.push(g({ ...base, sil: 'wrap', sleeve: 'threeQuarter', details: ['wrapLine', 'tie'] }));
  if (has(s, 'fit-and-flare', 'full skirt')) out.push(g({ ...base, sil: 'fitFlare', neck: 'sweetheart' }));
  if (has(s, 'sheath')) out.push(g({ ...base, sil: 'fitted', neck: 'round', hem: 96 }));
  if (has(s, 'bodycon')) out.push(g({ ...base, sil: 'bodycon', neck: 'square', sleeve: 'none', hem: 92 }));
  if (has(s, 'a-line')) out.push(g({ ...base, sil: 'aLine', neck: 'round' }));
  if (has(s, 'empire')) out.push(g({ ...base, sil: 'empire', hem: 104, details: ['empireSeam'] }));
  if (has(s, 'shift', 'tent')) out.push(g({ ...base, sil: has(s, 'tent') ? 'tent' : 'shift', neck: 'round', hem: 96 }));
  if (has(s, 'belted')) out.push(g({ ...base, sil: 'fitFlare', details: ['belt'] }));
  if (has(s, 'tiered')) out.push(g({ ...base, sil: 'aLine', details: ['tiers'] }));
  if (has(s, 'detailed shoulders')) out.push(g({ ...base, sil: 'fitted', neck: 'boat', sleeve: 'puff', details: ['embellishShoulder'] }));
  return out.slice(0, 4);
}

function kurtas(s: string): ArtSpec[] {
  const base = { neck: 'round' as const, sleeve: 'threeQuarter' as const, hem: 104 };
  const out: ArtSpec[] = [];
  const neck: NeckT | undefined = has(s, 'v-neck') ? 'v' : has(s, 'boat') ? 'boat' : undefined;
  if (has(s, 'a-line')) out.push(g({ ...base, sil: 'aLine', neck: neck ?? 'round', hem: has(s, 'calf') ? 116 : 106 }));
  if (has(s, 'anarkali')) out.push(g({ ...base, sil: 'anarkali', hem: 122, details: ['pleats'] }));
  if (has(s, 'flared')) out.push(g({ ...base, sil: 'flared', neck: 'v', hem: 108 }));
  if (has(s, 'tiered')) out.push(g({ ...base, sil: 'aLine', hem: 112, details: ['tiers'] }));
  if (has(s, 'princess')) out.push(g({ ...base, sil: 'fitted', hem: 104, details: ['princess', 'slits'] }));
  if (has(s, 'angrakha', 'wrap')) out.push(g({ ...base, sil: 'wrap', neck: 'v', hem: 108, details: ['wrapLine', 'tie'] }));
  if (has(s, 'peplum')) out.push(g({ ...base, sil: 'peplum', hem: 70 }));
  if (has(s, 'belted')) out.push(g({ ...base, sil: 'fitted', details: ['belt', 'slits'] }));
  if (has(s, 'empire')) out.push(g({ ...base, sil: 'empire', hem: 110, details: ['empireSeam'] }));
  if (has(s, 'kaftan')) out.push(g({ ...base, sil: 'kaftan', neck: 'v', hem: 100 }));
  if (has(s, 'boxy')) out.push(g({ ...base, sil: 'boxy', hem: 100 }));
  if (has(s, 'tight')) out.push(g({ ...base, sil: 'bodycon', hem: 100 }));
  if (has(s, 'short kurti')) out.push(g({ ...base, sil: 'straight', hem: 66, details: ['slits'] }));
  if (has(s, 'knee to calf')) out.push(g({ ...base, sil: 'aLine', hem: 98 }), g({ ...base, sil: 'aLine', hem: 118 }));
  if (has(s, 'yoke')) out.push(g({ ...base, sil: 'straight', details: ['yoke', 'slits'] }));
  if (has(s, 'hem') && has(s, 'embroidery')) out.push(g({ ...base, sil: 'straight', details: ['hemBorder', 'slits'] }));
  if (has(s, 'slit or placket', 'placket')) out.push(g({ ...base, sil: 'straight', details: ['frontSlit', 'slits'] }));
  if (has(s, 'jacket', 'shrug')) out.push(g({ ...base, sil: 'straight', sleeve: 'full', details: ['jacket'] }));
  if (has(s, 'straight') && !out.length) out.push(g({ ...base, sil: 'straight', neck: neck ?? 'round', details: ['slits'] }));
  if (has(s, 'shoulder embroidery') && !out.length) out.push(g({ ...base, sil: 'straight', neck: 'boat', details: ['embellishShoulder'] }));
  if (has(s, 'v-neck') && !out.length) out.push(g({ ...base, sil: 'aLine', neck: 'v' }));
  return out.slice(0, 3);
}

function ethnicBottoms(s: string): ArtSpec[] {
  const out: BottomStyle[] = [];
  if (has(s, 'churidar')) out.push('churidar');
  if (has(s, 'cigarette')) out.push('cigarette');
  if (has(s, 'straight pants', 'straight palazzo')) out.push('trouserStraight');
  if (has(s, 'palazzo')) out.push('palazzo');
  if (has(s, 'patiala')) out.push('patiala');
  if (has(s, 'dhoti')) out.push('dhoti');
  if (has(s, 'sharara')) out.push('sharara');
  if (has(s, 'gharara')) out.push('gharara');
  if (has(s, 'salwar') && !out.length) out.push('salwar');
  if (has(s, 'printed', 'bright') && !out.length) out.push('palazzo');
  return [...new Set(out)].slice(0, 3).map((style) => ({ k: 'bottoms', style, rise: 'high', tone: has(s, 'dark') ? 'dark' : undefined }));
}

function sarees(s: string): ArtSpec[] {
  const stiff = has(s, 'structured', 'kanjeevaram', 'banarasi', 'organza', 'stiff', 'tissue', 'thick tucks');
  const fabric = stiff ? 'stiff' : 'fluid';
  const pallu = has(s, 'straight down', 'down the front') ? 'front' : has(s, 'narrow') ? 'narrow' : has(s, 'wide pallu', 'spread') ? 'wide' : has(s, 'heavier pallu') ? 'wide' : 'shoulder';
  const border = has(s, 'border') || has(s, 'heavier') ? 'heavy' : 'light';
  return [{ k: 'saree', s: { fabric, pallu, border, belt: has(s, 'belt') } }];
}

function blouses(s: string): ArtSpec[] {
  const base: GarmentSpec = { sil: 'fitted', neck: 'round', sleeve: 'short', hem: 40 };
  const sleeve: GarmentSpec['sleeve'] = has(s, 'puff') ? 'puff' : has(s, 'elbow') ? 'elbow' : has(s, 'sleeveless') ? 'none' : has(s, 'cap') ? 'cap' : has(s, 'flared sleeves') ? 'bell' : 'short';
  const out: ArtSpec[] = [];
  const ns = necks(s);
  if (has(s, 'princess')) out.push(g({ ...base, sleeve: 'elbow', details: ['princess'] }));
  if (has(s, 'peplum')) out.push(g({ ...base, sil: 'peplum', hem: 48, neck: 'sweetheart' }));
  if (has(s, 'longline')) out.push(g({ ...base, hem: 50, neck: 'v', sleeve: 'elbow' }));
  if (has(s, 'loose', 'boxy')) out.push(g({ ...base, sil: 'boxy', hem: 42 }));
  if (has(s, 'embellished', 'embroidered')) out.push(g({ ...base, neck: 'boat', sleeve: 'elbow', details: ['embellishShoulder'] }));
  if (has(s, 'crop')) out.push(g({ ...base, hem: 36, neck: 'sweetheart' }));
  for (const n of ns) out.push(g({ ...base, neck: n, sleeve }));
  if (!out.length) out.push(g({ ...base, sleeve }));
  return out.slice(0, 3);
}

function lehengas(s: string): ArtSpec[] {
  const out: LehengaStyle[] = [];
  if (has(s, 'mermaid')) out.push('mermaid');
  if (has(s, 'a-line')) out.push('aLine');
  if (has(s, 'panelled')) out.push('panelled');
  if (has(s, 'flared', 'circular', 'heavy skirt')) out.push('flared');
  if (has(s, 'layered', 'ruffle', 'puffy')) out.push(has(s, 'ruffle', 'puffy') ? 'ruffled' : 'layered');
  if (has(s, 'jacket')) out.push('jacket');
  if (has(s, 'empire')) out.push('empire');
  if (has(s, 'long choli')) out.push('longCholi');
  if (has(s, 'choli') && !out.length) out.push('aLine');
  return [...new Set(out)].slice(0, 3).map((style) => ({ k: 'lehenga', style }));
}

function menShirts(s: string): ArtSpec[] {
  const out: ArtSpec[] = [];
  if (has(s, 'slim or regular')) out.push(shirt('slim'), shirt('regular'));
  if (has(s, 'regular-fit shirts')) out.push(shirt('regular'));
  if (has(s, 'v-neck tee')) out.push(tee('regular', 'v'));
  if (has(s, 'overshirt', 'layers')) out.push({ k: 'jacket', style: 'overshirt' });
  if (has(s, 'blazer', 'structured shoulders', 'jackets')) out.push({ k: 'jacket', style: 'blazer' });
  if (has(s, 'horizontal stripes')) out.push(tee(has(s, 'tight') ? 'slim' : 'regular', 'crew', ['stripesH']));
  if (has(s, 'vertical stripes')) out.push(shirt('regular', ['buttons', 'stripesV']));
  if (has(s, 'dark, solid')) out.push(shirt('regular'));
  if (has(s, 'regular or relaxed')) out.push(shirt('relaxed'));
  if (has(s, 'brighter', 'details on top')) out.push(shirt('regular', ['buttons', 'print']));
  if (has(s, 'tight tees', 'very tight')) out.push(tee('slim'));
  if (has(s, 'boxy', 'baggy', 'oversized')) out.push(tee('relaxed'));
  if (has(s, 'epaulette')) out.push(shirt('slim', ['buttons', 'pocket']));
  return out.slice(0, 3);
}

function menKurtas(s: string): ArtSpec[] {
  const base: GarmentSpec = { sil: 'straight', male: true, neck: 'mandarin', sleeve: 'full', hem: 104, details: ['placket', 'slits'] };
  const out: ArtSpec[] = [];
  if (has(s, 'nehru')) out.push({ k: 'jacket', style: 'nehru' });
  if (has(s, 'printed', 'textured')) out.push(g({ ...base, details: ['placket', 'print'] }));
  if (has(s, 'long', 'longer', 'calf')) out.push(g({ ...base, hem: 120 }));
  if (has(s, 'short kurta')) out.push(g({ ...base, hem: 76 }));
  if (has(s, 'shoulder embroidery')) out.push(g({ ...base, details: ['placket', 'embellishShoulder'] }));
  if (has(s, 'placket') && !out.length) out.push(g({ ...base, hem: 118, details: ['placket'] }));
  if (!out.length) out.push(g(base));
  return out.slice(0, 2);
}

function menJackets(s: string): ArtSpec[] {
  const out: JacketStyle[] = [];
  if (has(s, 'worn open')) out.push('nehruOpen');
  else if (has(s, 'nehru')) out.push('nehru');
  if (has(s, 'bandhgala')) out.push('bandhgala');
  return [...new Set(out)].map((style) => ({ k: 'jacket', style }));
}

function menCollars(s: string): ArtSpec[] {
  const out: ArtSpec[] = [];
  if (has(s, 'any collar')) out.push(shirt('regular'), g({ sil: 'straight', male: true, neck: 'mandarin', sleeve: 'short', hem: 60 }), tee('regular'));
  if (has(s, 'point collar', 'spread collar', 'cutaway', 'long point')) out.push(g({ sil: 'straight', male: true, neck: 'shirtCollar', sleeve: 'short', hem: 60, details: ['buttons'] }));
  if (has(s, 'mandarin')) out.push(g({ sil: 'straight', male: true, neck: 'mandarin', sleeve: 'short', hem: 60, details: ['placket'] }));
  if (has(s, 'v-neck', 'deep v')) out.push(tee('regular', 'v'));
  if (has(s, 'crew')) out.push(tee('regular'));
  return out.slice(0, 3);
}

export function artFor(groupId: string, tip: Tip, styling: Styling): ArtSpec[] {
  const s = ` ${tip.label.toLowerCase()} `;
  switch (groupId) {
    case 'glasses': return glasses(s);
    case 'earrings': return earrings(s);
    case 'hair': return hair(s, styling);
    case 'necklines': return necks(s).slice(0, 4).map((neck) => ({ k: 'garment', spec: { sil: 'fitted', neck, sleeve: 'short', hem: 46 }, zoom: 'neck', label: NECK_LABEL[neck] }) as ArtSpec);
    case 'collars': return menCollars(s).map((a) => (a.k === 'garment' ? { ...a, zoom: 'neck' as const } : a));
    case 'tops': return womenTops(s);
    case 'jeans': case 'trousers': return jeans(s, styling);
    case 'dresses': return dresses(s);
    case 'kurtas': return kurtas(s);
    case 'ethnicBottoms': return ethnicBottoms(s);
    case 'sarees': return sarees(s);
    case 'blouses': return blouses(s);
    case 'lehengas': return lehengas(s);
    case 'shirts': return menShirts(s);
    case 'menKurtas': return menKurtas(s);
    case 'nehruJackets': return menJackets(s);
    default: return [];
  }
}
