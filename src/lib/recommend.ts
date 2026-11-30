// Assemble the analysis into a profile and advice. Everything here is deterministic.
import { BODY_LABEL, type BodyAnalysis, type Styling } from './body';
import { FACE_SHAPES, type FaceAnalysis, type FaceShape } from './face';
import { contrastTip, paletteFor, type Palette } from './palettes';
import type { Contrast, SkinAnalysis, Undertone } from './skin';
import { bodyAdviceFor, BODY_SUMMARY, proportionTips } from '../rules/body';
import { climateTips, occasionTips, occupationTips, type Budget, type Climate, type Occasion, type Occupation, type Wear } from '../rules/context';
import { FACE_LABEL, FACE_SUMMARY, faceAdvice } from '../rules/face';
import type { AdviceGroup, Tip } from '../rules/types';

export type About = {
  styling: Styling;
  occupation: Occupation;
  occasions: Occasion[];
  climate: Climate;
  budget: Budget;
  wear: Wear;
  city?: string;
};

export type Profile = {
  about: About;
  face: { shape: FaceShape; detected: [FaceShape, FaceShape]; scores: FaceAnalysis['scores']; confidence: FaceAnalysis['confidence']; overridden: boolean } | null;
  colour: { monk: number; depth: SkinAnalysis['depth']; undertone: Undertone; contrast: Contrast; certainty: 'good' | 'fair' | 'low'; palette: Palette; skinHex: string } | null;
  body: { shape: BodyAnalysis['shape']; detected: BodyAnalysis['shape']; source: BodyAnalysis['source']; confidence: BodyAnalysis['confidence']; height: BodyAnalysis['height']; legs: BodyAnalysis['legs']; overridden: boolean } | null;
};

export type Recommendations = {
  faceSummary?: string;
  bodySummary?: string;
  colourTips: string[];
  groups: AdviceGroup[];
  proportion: Tip[];
  context: Tip[];
};

export function recommend(p: Profile): Recommendations {
  const groups: AdviceGroup[] = [];
  if (p.face) groups.push(...faceAdvice(p.face.shape, p.about.styling));
  if (p.body) {
    let body = bodyAdviceFor(p.body.shape, p.about.styling);
    if (p.about.wear === 'indian') body = body.filter((g) => g.section === 'indian');
    if (p.about.wear === 'western') body = body.filter((g) => g.section === 'western');
    groups.push(...body);
  }
  const colourTips: string[] = [];
  if (p.colour) {
    colourTips.push(p.colour.palette.summary, contrastTip(p.colour.contrast));
    colourTips.push(`Metals: ${p.colour.palette.metals.join(', ')}. Lips: ${p.colour.palette.lips}.`);
    if (p.colour.undertone === 'olive') colourTips.push('Olive undertones can look a little grey in pastels and neon. Muted jewel tones and earthy greens are your friends.');
  }
  return {
    faceSummary: p.face ? FACE_SUMMARY[p.face.shape] : undefined,
    bodySummary: p.body ? BODY_SUMMARY[p.body.shape] : undefined,
    colourTips,
    groups,
    proportion: p.body ? proportionTips(p.body.height, p.body.legs, p.about.styling) : [],
    context: [...occupationTips(p.about.occupation, p.about.styling), ...occasionTips(p.about.occasions, p.about.styling), ...climateTips(p.about.climate)],
  };
}

export const faceLabel = (s: FaceShape) => FACE_LABEL[s];
export const bodyLabel = (s: BodyAnalysis['shape']) => BODY_LABEL[s];
export { FACE_SHAPES, paletteFor };

const GENDER_WORD: Record<Styling, string> = { women: 'women', men: 'men' };

/** Search phrase for a tip: gender + best colour + garment. */
export function searchPhrase(tip: Tip, styling: Styling, colour?: string) {
  if (!tip.query) return null;
  const g = GENDER_WORD[styling];
  const q = tip.query.includes(' men') || tip.query.includes('women') ? tip.query : `${g} ${tip.query}`;
  return colour ? `${colour.toLowerCase().replace(/\s*\(.*\)/, '')} ${q}` : q;
}

export function shopLinks(phrase: string) {
  const enc = encodeURIComponent(phrase);
  const slug = phrase.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return [
    { store: 'Myntra', url: `https://www.myntra.com/${slug}?rawQuery=${enc}` },
    { store: 'Ajio', url: `https://www.ajio.com/search/?text=${enc}` },
    { store: 'Amazon', url: `https://www.amazon.in/s?k=${enc}` },
  ];
}
