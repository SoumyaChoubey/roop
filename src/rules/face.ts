// Face-shape rules: glasses, earrings, hair, necklines. A first draft for stylist review.
import type { FaceShape } from '../lib/face';
import type { Styling } from '../lib/body';
import { t, type AdviceGroup, type Tip } from './types';

type FaceRules = { great: Tip[]; skip: Tip[] };

export const FACE_LABEL: Record<FaceShape, string> = {
  oval: 'Oval', round: 'Round', square: 'Square', heart: 'Heart', oblong: 'Oblong (long)', diamond: 'Diamond',
};

export const FACE_SUMMARY: Record<FaceShape, string> = {
  oval: 'Balanced proportions, a little longer than wide, with a gently rounded jaw. Most styles work. Your goal is just to keep that balance.',
  round: 'Width and length are close, with soft curves and full cheeks. Angles and vertical lines add definition and length.',
  square: 'A strong, defined jaw about as wide as your forehead. Curves and soft lines balance the angles.',
  heart: 'A wider forehead and cheekbones tapering to a narrower chin. Adding width near the jaw balances the top.',
  oblong: 'Noticeably longer than wide, with straight sides. Width and horizontal lines bring balance.',
  diamond: 'Cheekbones are the widest point, with a narrower forehead and jaw. Soft width at the forehead and chin balances them.',
};

const GLASSES: Record<FaceShape, FaceRules> = {
  oval: {
    great: [t('Rectangle or square frames', 'Keep your natural balance', 'rectangle eyeglasses'), t('Wayfarers and aviators', 'Classic shapes that suit balanced faces', 'wayfarer sunglasses'), t('Frames as wide as your face', 'Neither pinches nor overwhelms', 'eyeglasses')],
    skip: [t('Oversized frames', 'Can hide your balanced features')],
  },
  round: {
    great: [t('Rectangle and square frames', 'Angles add definition', 'rectangle eyeglasses'), t('Angular wayfarers', 'Lengthens and sharpens', 'wayfarer eyeglasses'), t('Browline frames', 'A strong top line lifts the face', 'browline eyeglasses')],
    skip: [t('Round frames', 'Repeat the curves'), t('Small, narrow frames', 'Make the face look wider')],
  },
  square: {
    great: [t('Round and oval frames', 'Soften a strong jaw', 'round eyeglasses'), t('Aviators', 'The curved bottom balances the angles', 'aviator sunglasses'), t('Rimless or thin metal frames', 'Light and soft', 'rimless eyeglasses')],
    skip: [t('Boxy, heavy square frames', 'Repeat the jaw angles')],
  },
  heart: {
    great: [t('Bottom-heavy or rimless frames', 'Add width near the chin', 'rimless eyeglasses'), t('Oval and round frames', 'Soften the forehead', 'oval eyeglasses'), t('Light colours or clear frames', 'Keep the eye area light', 'transparent eyeglasses')],
    skip: [t('Heavy top rims and decorated brows', 'Make the forehead look wider')],
  },
  oblong: {
    great: [t('Deep, tall frames', 'Break up the length', 'oversized eyeglasses'), t('Round and square frames with bold temples', 'Add width', 'round eyeglasses'), t('Wayfarers', 'Horizontal weight', 'wayfarer eyeglasses')],
    skip: [t('Narrow, shallow frames', 'Make the face look longer')],
  },
  diamond: {
    great: [t('Cat-eye frames', 'Widen the forehead line', 'cat eye eyeglasses'), t('Oval and rimless frames', 'Soften the cheekbones', 'oval eyeglasses'), t('Browline frames', 'Add width at the brow', 'browline eyeglasses')],
    skip: [t('Narrow or boxy frames', 'Emphasise the cheekbone width')],
  },
};

const EARRINGS: Record<FaceShape, FaceRules> = {
  oval: {
    great: [t('Almost any style: studs, hoops, jhumkas', 'Your proportions carry them all', 'jhumka earrings'), t('Teardrops and danglers', 'Highlight your cheekbones', 'drop earrings')],
    skip: [t('Very wide, heavy pieces', 'Can make the lower face look wider')],
  },
  round: {
    great: [t('Long drops and linear danglers', 'Add length', 'long drop earrings'), t('Jhumkas with a long chain', 'Draw the eye downward', 'long jhumka earrings'), t('Angular or geometric shapes', 'Add definition', 'geometric earrings')],
    skip: [t('Big round hoops and round chandbalis', 'Repeat the roundness'), t('Chunky studs', 'Add width at the cheeks')],
  },
  square: {
    great: [t('Hoops and curved chandbalis', 'Curves soften the jaw', 'chandbali earrings'), t('Teardrops and curved jhumkas', 'Rounded movement', 'jhumka earrings')],
    skip: [t('Square or sharply geometric studs', 'Echo the jaw angles')],
  },
  heart: {
    great: [t('Jhumkas and chandeliers wider at the bottom', 'Add width near the chin', 'jhumka earrings'), t('Teardrops', 'Balance a narrower chin', 'teardrop earrings')],
    skip: [t('Top-heavy studs and ear cuffs', 'Add width at the top')],
  },
  oblong: {
    great: [t('Chunky studs and clusters', 'Add width', 'stud earrings'), t('Small hoops and short chandbalis', 'Width without length', 'chandbali earrings'), t('Short jhumkas', 'Sit high, add width', 'short jhumka earrings')],
    skip: [t('Long linear drops', 'Make the face look longer')],
  },
  diamond: {
    great: [t('Teardrops and chandbalis', 'Fill out the chin area', 'chandbali earrings'), t('Studs and soft hoops', 'Simple and balancing', 'hoop earrings')],
    skip: [t('Sharp, diamond-shaped or angular drops', 'Repeat the cheekbone angles')],
  },
};

const HAIR_WOMEN: Record<FaceShape, FaceRules> = {
  oval: { great: [t('Most cuts: long layers, bob, lob, pixie', 'Your proportions are balanced'), t('Centre or side part', 'Both work')], skip: [t('Heavy fringe covering the forehead', 'Hides your balance')] },
  round: { great: [t('Long layers past the chin', 'Lengthen the face'), t('Side part and side-swept fringe', 'Add an angle'), t('Volume at the crown', 'Adds height')], skip: [t('Chin-length blunt bob', 'Widens at the cheeks'), t('Blunt straight fringe', 'Shortens the face')] },
  square: { great: [t('Soft waves and long layers', 'Soften the jaw'), t('Side-swept fringe', 'Breaks up the angles'), t('Layered shoulder-length cuts', 'Movement around the jaw')], skip: [t('Blunt bob at jaw level', 'Draws a line along the jaw')] },
  heart: { great: [t('Chin-length or lob cuts', 'Add width at the jaw'), t('Curtain bangs or side fringe', 'Narrow the forehead'), t('Volume at the ends', 'Balances the chin')], skip: [t('Lots of volume at the crown', 'Widens the top'), t('Sleek, pulled-back styles', 'Expose the full forehead')] },
  oblong: { great: [t('Curtain bangs or a fringe', 'Shorten the face'), t('Waves and volume at the sides', 'Add width'), t('Shoulder-length lob', 'Breaks the length')], skip: [t('Very long, flat, straight hair', 'Adds length'), t('Height on top', 'Makes the face longer')] },
  diamond: { great: [t('Chin-length bob', 'Adds width at the jaw'), t('Side-swept fringe', 'Widens the forehead'), t('Tucking hair behind the ears', 'Shows off cheekbones')], skip: [t('Volume at cheekbone level', 'Widens the widest point')] },
};

const HAIR_MEN: Record<FaceShape, FaceRules> = {
  oval: { great: [t('Most cuts: quiff, side part, crew cut, textured crop', 'Balanced proportions'), t('Any beard length', 'Your choice')], skip: [t('Heavy fringe over the forehead', 'Hides your balance')] },
  round: { great: [t('Height on top with short sides (quiff, pompadour, fade)', 'Lengthens the face'), t('A beard shaped to a point at the chin', 'Adds angles')], skip: [t('Bowl cuts and round fringes', 'Repeat the roundness'), t('Full, rounded beard at the cheeks', 'Adds width')] },
  square: { great: [t('Crew cut, buzz cut, side part, undercut', 'Show off a strong jaw'), t('Stubble or a short boxed beard', 'Keeps definition')], skip: [t('Very heavy, square beards', 'Make the jaw look boxy')] },
  heart: { great: [t('Side-swept fringe or medium textured cuts', 'Narrow the forehead'), t('A full beard', 'Adds width at the jaw')], skip: [t('Very short sides with height on top', 'Widens the forehead')] },
  oblong: { great: [t('Side part with some length at the sides', 'Adds width'), t('A forward fringe', 'Shortens the face'), t('A beard with fuller sides', 'Widens the lower face')], skip: [t('Tall quiffs and pompadours', 'Add length'), t('Long goatee', 'Lengthens the chin')] },
  diamond: { great: [t('Textured crop or fringe', 'Widens the forehead'), t('Longer sides', 'Softens the cheekbones'), t('A full beard at the chin', 'Balances the jaw')], skip: [t('Very short, tight sides', 'Exaggerate cheekbones')] },
};

const NECKLINES_WOMEN: Record<FaceShape, FaceRules> = {
  oval: { great: [t('V-neck, sweetheart, boat and scoop', 'Most necklines suit you', undefined, { Neck: ['V-Neck', 'Sweetheart', 'Boat', 'Scoop', 'Round'] })], skip: [t('Very high, tight necks with heavy collars', 'Can crowd the face')] },
  round: { great: [t('V-neck and deep U-neck', 'Add length', undefined, { Neck: ['V-Neck', 'U-Neck', 'Keyhole'] }), t('Sweetheart and angular collars', 'Add definition', undefined, { Neck: ['Sweetheart', 'Shirt Collar', 'Mandarin'] })], skip: [t('High round necks and chokers', 'Repeat the roundness')] },
  square: { great: [t('Scoop, U-neck and sweetheart', 'Curves soften the jaw', undefined, { Neck: ['Scoop', 'U-Neck', 'Sweetheart', 'Round'] })], skip: [t('Square and wide boat necks', 'Echo the jaw line')] },
  heart: { great: [t('Boat neck, scoop and wide U-neck', 'Add width below the chin', undefined, { Neck: ['Boat', 'Scoop', 'U-Neck', 'Sweetheart'] })], skip: [t('Deep, narrow V-necks', 'Emphasise a pointed chin')] },
  oblong: { great: [t('Boat neck, high round neck and collars', 'Add width', undefined, { Neck: ['Boat', 'Round', 'Mandarin', 'Collar', 'Square'] })], skip: [t('Deep V and plunging necks', 'Add length')] },
  diamond: { great: [t('Sweetheart, scoop and boat', 'Add width at the jaw and shoulders', undefined, { Neck: ['Sweetheart', 'Scoop', 'Boat', 'Round'] })], skip: [t('Narrow halter necks', 'Emphasise the cheekbones')] },
};

const COLLARS_MEN: Record<FaceShape, FaceRules> = {
  oval: { great: [t('Any collar: point, spread, mandarin, crew', 'Balanced proportions')], skip: [] },
  round: { great: [t('Point collars and V-neck tees', 'Add length'), t('Mandarin (band) collars', 'Clean vertical line')], skip: [t('Wide spread collars', 'Add width')] },
  square: { great: [t('Point collars and V-necks', 'Lengthen and soften'), t('Round crew-neck tees', 'Softer line')], skip: [t('Very wide cutaway collars', 'Widen the jaw')] },
  heart: { great: [t('Spread collars and crew necks', 'Add width below the chin')], skip: [t('Deep V-necks', 'Emphasise a narrow chin')] },
  oblong: { great: [t('Spread collars and crew necks', 'Add width')], skip: [t('Deep V-necks and long point collars', 'Add length')] },
  diamond: { great: [t('Spread collars and crew necks', 'Add width at the jaw')], skip: [t('Narrow, long point collars', 'Narrow the jaw')] },
};

export function faceAdvice(shape: FaceShape, styling: Styling): AdviceGroup[] {
  const groups: AdviceGroup[] = [
    { id: 'glasses', title: 'Glasses & sunglasses', section: 'face', category: 'eyewear', ...GLASSES[shape] },
    { id: 'hair', title: styling === 'women' ? 'Haircuts' : 'Haircuts & beard', section: 'face', ...(styling === 'women' ? HAIR_WOMEN : HAIR_MEN)[shape] },
  ];
  if (styling === 'women') {
    groups.splice(1, 0, { id: 'earrings', title: 'Earrings', section: 'face', category: 'earrings', ...EARRINGS[shape] });
    groups.push({ id: 'necklines', title: 'Necklines (tops, kurtas & blouses)', section: 'face', ...NECKLINES_WOMEN[shape] });
  } else {
    groups.push({ id: 'collars', title: 'Collars & necklines', section: 'face', ...COLLARS_MEN[shape] });
  }
  return groups;
}

/** Neckline attribute targets from the face, shared with body rules for kurtas, tops and blouses. */
export const faceNeckMatch = (shape: FaceShape) => NECKLINES_WOMEN[shape].great.flatMap((g) => g.match?.Neck ?? []);
