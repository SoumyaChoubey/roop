// Body-shape rules for Western and Indian wear. Language is proportion-based: "balance",
// "highlight", "elongate", never "hide" or "flaws". A first draft for Indian consultants to review.
// `match` keys use Myntra specification labels (Shape, Neck, Sleeve Length, Length, Fit, Waist Rise).
import type { BodyShape } from '../lib/body';
import { t, type AdviceGroup, type Tip } from './types';

type G = { great: Tip[]; skip: Tip[]; note?: string };
type WomenSet = Record<'tops' | 'jeans' | 'dresses' | 'kurtas' | 'ethnicBottoms' | 'sarees' | 'blouses' | 'lehengas', G>;
type MenSet = Record<'shirts' | 'trousers' | 'menKurtas' | 'nehruJackets', G>;

export const BODY_SUMMARY: Record<BodyShape, string> = {
  hourglass: 'Your bust and hips are balanced, with a clearly defined waist. Styles that follow your shape and mark the waist look great.',
  pear: 'Your hips are wider than your shoulders and bust. Adding interest up top and keeping lines clean below brings balance.',
  apple: 'You carry more through the middle, often with great legs and arms. Open necklines, vertical lines and fabric that skims (not clings) look best.',
  rectangle: 'Your shoulders, waist and hips are similar widths: a straight, athletic frame. Shape, layers and waist detail add curves.',
  invertedTriangle: 'Your shoulders or bust are wider than your hips. Clean lines on top and volume or detail below bring balance.',
  trapezoid: 'Shoulders a little wider than your waist: a balanced frame. Most fits work. Keep things tailored.',
  triangle: 'Your hips and waist are wider than your chest. Structure at the shoulders and straight lines below bring balance.',
  oval: 'You carry more through the middle. Vertical lines, open layers and a relaxed (not tight) fit look sharp.',
};

const WOMEN: Record<'hourglass' | 'pear' | 'apple' | 'rectangle' | 'invertedTriangle', WomenSet> = {
  hourglass: {
    tops: { great: [t('Wrap tops and fitted tops', 'Follow your curves', 'wrap top', { Fit: ['Fitted', 'Regular'] }), t('V and sweetheart necks', 'Balance the bust', 'v neck top'), t('Belted or tucked styles', 'Mark your waist', 'tie up top')], skip: [t('Boxy, oversized tops', 'Hide your waist')] },
    jeans: { great: [t('High-rise straight or skinny jeans', 'Show the waist-to-hip line', 'high rise straight jeans', { Fit: ['Straight', 'Skinny', 'Slim'], 'Waist Rise': ['High-Rise'] }), t('Bootcut and wide-leg high-rise', 'Balance curvy hips', 'bootcut jeans', { Fit: ['Bootcut', 'Wide Leg', 'Flared'] })], skip: [t('Low-rise baggy jeans', 'Lose the waist')] },
    dresses: { great: [t('Wrap, fit-and-flare and sheath dresses', 'Follow your shape', 'wrap dress', { Shape: ['Wrap', 'Fit and Flare', 'Sheath', 'Bodycon'] })], skip: [t('Shift and tent dresses', 'Lose your waist')] },
    kurtas: { great: [t('Princess-cut or fitted straight kurtas', 'Shaped seams follow your curves', 'fitted straight kurta', { Shape: ['Straight', 'Princess'] }), t('Anarkali with a defined waist', 'Celebrates the waist', 'anarkali kurta', { Shape: ['Anarkali'] }), t('Angrakha (wrap) kurtas', 'Wrap lines mark the waist', 'angrakha kurta', { Shape: ['Angrakha'] })], skip: [t('Kaftans and boxy, unshaped kurtas', 'Hide your waist')] },
    ethnicBottoms: { great: [t('Churidar and cigarette pants', 'Sleek lines', 'churidar', { Type: ['Churidar', 'Cigarette'] }), t('Straight pants', 'Clean and easy', 'straight pants women ethnic')], skip: [t('Very voluminous Patiala salwars', 'Add bulk at the hip')] },
    sarees: { great: [t('Chiffon, georgette and crepe', 'Fluid fabrics follow your curves', 'georgette saree'), t('Neatly pleated Nivi drape', 'Shows the waist', 'saree')], skip: [t('Very stiff, bulky drapes', 'Hide your shape')] },
    blouses: { great: [t('Fitted, princess-cut blouses', 'Shaped fit', 'princess cut blouse'), t('Sweetheart and V-necks with elbow sleeves', 'Balanced and elegant', 'sweetheart neck blouse')], skip: [t('Loose, boxy blouses', 'Lose definition')] },
    lehengas: { great: [t('Mermaid and A-line lehengas', 'Follow your shape', 'mermaid lehenga')], skip: [t('Heavily layered, puffy lehengas', 'Add bulk')] },
  },
  pear: {
    tops: { great: [t('Boat neck, off-shoulder and square necks', 'Widen the shoulder line', 'boat neck top', { Neck: ['Boat', 'Off-Shoulder', 'Square'] }), t('Puff or detailed sleeves', 'Add interest up top', 'puff sleeve top', { 'Sleeve Styling': ['Puff'] }), t('Bright colours and prints on top', 'Draw the eye upward', 'printed top')], skip: [t('Tops that end at the widest part of the hip', 'Draw a line across the hips')] },
    jeans: { great: [t('Bootcut, flared and wide-leg jeans', 'Balance the hips', 'bootcut jeans', { Fit: ['Bootcut', 'Flared', 'Wide Leg'] }), t('Dark-wash straight jeans', 'Clean line from hip to hem', 'dark straight jeans', { Fit: ['Straight'] })], skip: [t('Light-wash skinny jeans with hip details', 'Draw focus to the hips')] },
    dresses: { great: [t('A-line, fit-and-flare and empire-waist dresses', 'Skim the hips', 'a-line dress', { Shape: ['A-Line', 'Fit and Flare', 'Empire'] })], skip: [t('Bodycon dresses', 'Cling at the hips')] },
    kurtas: { great: [t('A-line, anarkali and flared kurtas', 'Flow past the hips', 'a-line kurta', { Shape: ['A-Line', 'Anarkali', 'Flared'] }), t('Knee to calf length', 'Skims the widest point', 'calf length kurta', { Length: ['Calf', 'Knee'] }), t('Embroidered yoke or neckline', 'Draws the eye up', 'yoke design kurta')], skip: [t('Short kurtis ending at the hip', 'Cut across the widest point'), t('Heavy embroidery at the hem', 'Adds width at the bottom')] },
    ethnicBottoms: { great: [t('Straight pants and dark palazzos', 'Clean vertical line', 'straight palazzo', { Type: ['Palazzo', 'Straight'] }), t('Churidar under a long A-line kurta', 'Long, lean line', 'churidar')], skip: [t('Light-coloured Patiala with a short kurti', 'Adds volume at the hip')] },
    sarees: { great: [t('Flowing chiffon, georgette, crepe or soft silk', 'Drapes without bulk', 'chiffon saree'), t('A heavier pallu and blouse, a lighter body', 'Moves the focus up', 'saree with embroidered pallu')], skip: [t('Stiff organza or tissue at the hips', 'Puffs out where you\'re widest')] },
    blouses: { great: [t('Boat neck and puff or elbow sleeves', 'Widen the shoulders', 'boat neck blouse'), t('Embellished shoulders and back', 'Draws the eye up', 'embroidered blouse')], skip: [t('Very plain, sleeveless blouses with a heavy saree', 'Unbalances the top and bottom')] },
    lehengas: { great: [t('A-line or panelled lehengas', 'Skim the hips', 'a-line lehenga'), t('A detailed choli or dupatta draped on the shoulder', 'Balances with focus on top', 'lehenga choli')], skip: [t('Ruffles and heavy flare at the hip', 'Add width')] },
  },
  apple: {
    tops: { great: [t('V-necks and wrap tops', 'Open, vertical neckline', 'v neck top', { Neck: ['V-Neck', 'Wrap'] }), t('Empire-line and flowy tunics', 'Skim the middle', 'empire top'), t('Long open shrugs and jackets', 'Vertical lines', 'longline shrug')], skip: [t('Clingy fabric at the midriff', 'Draws focus to the middle'), t('Belts at the natural waist', 'Cut across the middle')] },
    jeans: { great: [t('Straight and bootcut jeans with stretch, mid to high rise', 'Comfortable and lengthening', 'straight jeans stretchable', { Fit: ['Straight', 'Bootcut', 'Regular'] })], skip: [t('Low-rise jeans', 'Sit under the middle')] },
    dresses: { great: [t('Empire-waist, A-line, shift and wrap dresses', 'Skim the middle, show your legs', 'empire dress', { Shape: ['Empire', 'A-Line', 'Shift', 'Wrap'] })], skip: [t('Bodycon and belted dresses', 'Focus on the middle')] },
    kurtas: { great: [t('Straight and A-line kurtas with a front slit or placket', 'Long vertical line', 'straight kurta', { Shape: ['Straight', 'A-Line'] }), t('Empire-line kurtas', 'Skim the middle', 'empire kurta', { Shape: ['Empire'] }), t('Long jackets or shrugs over kurtas', 'Vertical layers', 'kurta with jacket')], skip: [t('Tight kurtas and belted or peplum styles', 'Draw focus to the middle')] },
    ethnicBottoms: { great: [t('Straight pants, cigarette pants and palazzos', 'Long, clean line', 'straight pants', { Type: ['Straight', 'Palazzo', 'Cigarette'] })], skip: [t('Dhoti pants and Patiala with gathers at the waist', 'Add bulk at the middle')] },
    sarees: { great: [t('Soft chiffon and georgette', 'Drapes smoothly', 'georgette saree'), t('A long pallu falling straight down the front', 'A vertical line', 'saree')], skip: [t('Thick tucks and heavy waist belts', 'Add bulk at the middle')] },
    blouses: { great: [t('Longline blouses', 'More coverage, longer line', 'longline blouse'), t('V and sweetheart necks with elbow sleeves', 'Open and elongating', 'v neck blouse')], skip: [t('Very short crop blouses (if you prefer coverage)', 'Shows more midriff')] },
    lehengas: { great: [t('Empire-waist or jacket lehengas', 'Skim the middle', 'jacket lehenga'), t('A long choli', 'Smooth line', 'long choli lehenga')], skip: [t('Heavy waistbands and crop cholis (if you prefer coverage)', 'Focus on the middle')] },
  },
  rectangle: {
    tops: { great: [t('Peplum, ruffles and wrap tops', 'Create curves', 'peplum top', { Shape: ['Peplum', 'Wrap'] }), t('Belted and tucked tops', 'Create a waist', 'belted top'), t('Crop tops with high-rise bottoms', 'Define the waist', 'crop top')], skip: [t('Boxy, straight-cut tops', 'Keep everything straight')] },
    jeans: { great: [t('Mom, flared and boyfriend jeans', 'Add shape at the hip and leg', 'mom fit jeans', { Fit: ['Mom', 'Flared', 'Boyfriend', 'Relaxed'] }), t('High-rise skinny jeans', 'Show off a lean frame', 'high rise skinny jeans', { Fit: ['Skinny'] })], skip: [t('Low-rise straight jeans', 'Flatten the shape')] },
    dresses: { great: [t('Belted, fit-and-flare, tiered and wrap dresses', 'Add curves', 'fit and flare dress', { Shape: ['Fit and Flare', 'Wrap', 'Tiered', 'A-Line'] })], skip: [t('Straight shift dresses without a waist', 'Boxy')] },
    kurtas: { great: [t('Anarkali, flared and tiered kurtas', 'Add volume and shape', 'anarkali kurta', { Shape: ['Anarkali', 'Flared', 'Tiered'] }), t('Angrakha, peplum and belted kurtas', 'Create a waist', 'angrakha kurta', { Shape: ['Angrakha', 'Peplum'] })], skip: [t('Straight, boxy kurtas with no detail', 'Keep everything straight')] },
    ethnicBottoms: { great: [t('Dhoti pants, Patiala, sharara and palazzo', 'Volume adds curves', 'sharara', { Type: ['Dhoti', 'Patiala', 'Sharara', 'Palazzo'] })], skip: [] },
    sarees: { great: [t('Structured silks: Kanjeevaram, Banarasi, organza', 'Add shape', 'banarasi saree'), t('A saree belt', 'Creates a waist', 'saree belt')], skip: [t('Very limp, clingy fabrics', 'Flatten the shape')] },
    blouses: { great: [t('Peplum and sweetheart blouses', 'Add curves', 'peplum blouse'), t('Puff or flared sleeves', 'Add shape', 'puff sleeve blouse')], skip: [] },
    lehengas: { great: [t('Flared, circular and layered lehengas', 'Volume and movement', 'flared lehenga')], skip: [] },
  },
  invertedTriangle: {
    tops: { great: [t('V-necks and raglan sleeves', 'Narrow the shoulder line', 'v neck top', { Neck: ['V-Neck'] }), t('Simple shoulders in darker colours', 'Keep the top calm', 'solid top')], skip: [t('Puff sleeves, boat necks and shoulder pads', 'Widen the shoulders')] },
    jeans: { great: [t('Wide-leg, flared and bootcut jeans', 'Add volume below', 'wide leg jeans', { Fit: ['Wide Leg', 'Flared', 'Bootcut'] }), t('Light colours, prints and pocket details', 'Draw the eye down', 'cargo jeans')], skip: [t('Dark skinny jeans', 'Make the hips look narrower')] },
    dresses: { great: [t('A-line and fit-and-flare with a full skirt', 'Volume below', 'a-line dress', { Shape: ['A-Line', 'Fit and Flare', 'Skater'] })], skip: [t('Heavily detailed shoulders', 'Widen the top')] },
    kurtas: { great: [t('A-line and anarkali kurtas with a full flare', 'Volume at the hem', 'anarkali kurta', { Shape: ['A-Line', 'Anarkali', 'Flared'] }), t('V-neck kurtas', 'Narrow the top', 'v neck kurta', { Neck: ['V-Neck'] })], skip: [t('Boat necks and heavy shoulder embroidery', 'Widen the shoulders')] },
    ethnicBottoms: { great: [t('Palazzo, sharara, gharara and Patiala', 'Volume below balances shoulders', 'palazzo', { Type: ['Palazzo', 'Sharara', 'Gharara', 'Patiala'] }), t('Bright or printed bottoms', 'Draw the eye down', 'printed palazzo')], skip: [] },
    sarees: { great: [t('A heavier border at the hem and full pleats', 'Weight at the bottom', 'saree with heavy border'), t('A narrow, pleated pallu on the shoulder', 'Keeps shoulders light', 'saree')], skip: [t('A wide pallu spread across the shoulder', 'Widens the top')] },
    blouses: { great: [t('V-neck and sleeveless or cap-sleeve blouses', 'Narrow the shoulders', 'v neck blouse')], skip: [t('Puff sleeves and boat necks', 'Widen the shoulders')] },
    lehengas: { great: [t('Fully flared lehenga with a heavy skirt and a simpler choli', 'Balances the shoulders', 'flared lehenga')], skip: [t('A heavily embellished choli with a plain skirt', 'Adds weight on top')] },
  },
};

const MEN: Record<'trapezoid' | 'invertedTriangle' | 'rectangle' | 'triangle' | 'oval', MenSet> = {
  trapezoid: {
    shirts: { great: [t('Slim or regular-fit shirts and tees', 'Show a balanced frame', 'slim fit shirt men', { Fit: ['Slim', 'Regular'] })], skip: [t('Very baggy fits', 'Hide your shape')] },
    trousers: { great: [t('Slim-tapered chinos and jeans', 'Clean proportions', 'slim fit chinos men', { Fit: ['Slim', 'Tapered'] })], skip: [] },
    menKurtas: { great: [t('Straight, knee-length kurtas', 'Classic and balanced', 'straight kurta men', { Shape: ['Straight'] })], skip: [] },
    nehruJackets: { great: [t('A fitted Nehru jacket or bandhgala', 'Tailoring suits your frame', 'nehru jacket men')], skip: [] },
  },
  invertedTriangle: {
    shirts: { great: [t('Regular-fit shirts and V-neck tees', 'Don\'t over-emphasise the shoulders', 'regular fit shirt men', { Fit: ['Regular'] })], skip: [t('Shoulder epaulettes and very tight tees', 'Widen the top')] },
    trousers: { great: [t('Straight or relaxed trousers and jeans', 'Add some weight below', 'straight fit trousers men', { Fit: ['Straight', 'Relaxed', 'Regular'] })], skip: [t('Very skinny jeans', 'Exaggerate the V shape')] },
    menKurtas: { great: [t('Straight kurtas with simple shoulders', 'Clean line', 'straight kurta men', { Shape: ['Straight'] })], skip: [t('Heavy shoulder embroidery', 'Widens the top')] },
    nehruJackets: { great: [t('A fitted Nehru jacket in a darker colour', 'Structured but calm', 'nehru jacket men')], skip: [] },
  },
  rectangle: {
    shirts: { great: [t('Layers: overshirts, jackets, structured blazers', 'Add shape at the shoulders', 'overshirt men'), t('Textures and horizontal stripes', 'Add dimension', 'striped shirt men')], skip: [t('Very boxy, oversized tees on their own', 'Flatten the shape')] },
    trousers: { great: [t('Slim-straight trousers and jeans', 'Clean line', 'slim straight jeans men', { Fit: ['Slim', 'Straight'] })], skip: [] },
    menKurtas: { great: [t('Kurta with a Nehru jacket', 'Adds structure', 'kurta with nehru jacket men'), t('Textured or printed kurtas', 'Add dimension', 'printed kurta men')], skip: [] },
    nehruJackets: { great: [t('A structured Nehru jacket or bandhgala', 'Builds the shoulder line', 'bandhgala men')], skip: [] },
  },
  triangle: {
    shirts: { great: [t('Structured shoulders, layers and jackets', 'Broaden the top', 'blazer men'), t('Brighter colours and details on top', 'Draw the eye up', 'printed shirt men')], skip: [t('Tight tees on their own', 'Emphasise the middle and hips')] },
    trousers: { great: [t('Dark, straight-fit trousers and jeans', 'Clean, streamlined base', 'straight fit trousers men', { Fit: ['Straight', 'Regular'] })], skip: [t('Skinny jeans and bright trousers', 'Emphasise the hips')] },
    menKurtas: { great: [t('Straight kurtas, slightly longer', 'Fall past the hips', 'long kurta men', { Shape: ['Straight'], Length: ['Knee', 'Calf'] })], skip: [t('Short kurtas ending at the hip', 'Cut across the widest point')] },
    nehruJackets: { great: [t('A Nehru jacket or bandhgala with structured shoulders', 'Broadens the top', 'nehru jacket men')], skip: [] },
  },
  oval: {
    shirts: { great: [t('Dark, solid tops and vertical stripes', 'Elongate', 'solid shirt men'), t('Regular or relaxed fit, plus an open overshirt', 'Skim, don\'t cling', 'regular fit shirt men', { Fit: ['Regular', 'Relaxed'] })], skip: [t('Tight tees and horizontal stripes', 'Widen the middle')] },
    trousers: { great: [t('Straight, mid-rise, flat-front trousers', 'Comfortable and streamlined', 'straight fit trousers men', { Fit: ['Straight', 'Regular'] })], skip: [t('Low-rise or skinny jeans', 'Sit under the middle')] },
    menKurtas: { great: [t('Long, straight kurtas with a front placket', 'Strong vertical line', 'long straight kurta men', { Shape: ['Straight'], Length: ['Knee', 'Calf'] })], skip: [t('Short kurtas', 'Cut across the middle')] },
    nehruJackets: { great: [t('A Nehru jacket worn open, or a long bandhgala', 'Vertical lines', 'nehru jacket men')], skip: [] },
  },
};

const TITLES: Record<string, [string, AdviceGroup['section']]> = {
  tops: ['Tops', 'western'], jeans: ['Jeans & trousers', 'western'], dresses: ['Dresses', 'western'],
  kurtas: ['Kurtas & kurtis', 'indian'], ethnicBottoms: ['Salwar, palazzo & churidar', 'indian'],
  sarees: ['Sarees', 'indian'], blouses: ['Saree blouses', 'indian'], lehengas: ['Lehengas', 'indian'],
  shirts: ['Shirts & tees', 'western'], trousers: ['Trousers & jeans', 'western'],
  menKurtas: ['Kurtas', 'indian'], nehruJackets: ['Nehru jackets & bandhgalas', 'indian'],
};

export function bodyAdviceFor(shape: BodyShape, styling: 'women' | 'men'): AdviceGroup[] {
  const set = styling === 'women'
    ? (WOMEN as Record<string, WomenSet>)[shape] ?? WOMEN.rectangle
    : (MEN as Record<string, MenSet>)[shape] ?? MEN.rectangle;
  return Object.entries(set).map(([id, g]) => ({
    id, title: TITLES[id][0], section: TITLES[id][1], category: id as AdviceGroup['category'], ...(g as G),
  }));
}

/** Height and leg-length modifiers. */
export function proportionTips(height: 'petite' | 'average' | 'tall' | null, legs: 'shorter' | 'balanced' | 'longer' | null, styling: 'women' | 'men'): Tip[] {
  const out: Tip[] = [];
  if (height === 'petite') {
    out.push(t('Monochrome or tone-on-tone outfits', 'One unbroken colour line adds height'));
    out.push(styling === 'women'
      ? t('Knee-length kurtas and A-lines that end above the calf', 'Very long, heavy kurtas can overwhelm a petite frame')
      : t('Knee-length kurtas and slim trousers', 'Long kurtas shorten the legs'));
  }
  if (height === 'tall') {
    out.push(styling === 'women'
      ? t('Ankle-length anarkalis, maxis and wide palazzos', 'You carry length and volume beautifully')
      : t('Calf-length kurtas and long bandhgalas', 'You carry length well'));
  }
  if (legs === 'shorter') out.push(t('High-rise bottoms, tucked or cropped tops, footwear in the same colour as your bottoms', 'Lengthen the leg line'));
  if (legs === 'longer') out.push(t('Longer tops and tunics, mid-rise bottoms', 'Balance a shorter torso'));
  return out;
}
