// Engine smoke tests (no browser needed): npm run test
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { deltaE2000, hexToLab, labToRgb, linearToSrgb, nearestMonk, srgbToLinear } from '../src/lib/color';
import { analyseBody, shapeFromMeasurements } from '../src/lib/body';
import { analyseSkin, combineUndertone, emptyQuiz } from '../src/lib/skin';
import { PALETTES, paletteFor } from '../src/lib/palettes';
import { recommend, searchPhrase, type Profile } from '../src/lib/recommend';
import { FACE_SHAPES } from '../src/lib/face';
import { bodyAdviceFor } from '../src/rules/body';
import { faceAdvice } from '../src/rules/face';

let passed = 0;
const test = (name: string, fn: () => void | Promise<void>) => Promise.resolve(fn()).then(() => { passed++; console.log(`✓ ${name}`); });

await test('CIEDE2000 matches the Sharma et al. reference pair', () => {
  const d = deltaE2000({ L: 50, a: 2.6772, b: -79.7751 }, { L: 50, a: 0, b: -82.7485 });
  assert.ok(Math.abs(d - 2.0425) < 0.001, `got ${d}`);
});

await test('Lab round-trip is stable', () => {
  const lab = hexToLab('#a07e56');
  const back = hexToLab(`#${Object.values(labToRgb(lab)).map((v) => v.toString(16).padStart(2, '0')).join('')}`);
  assert.ok(deltaE2000(lab, back) < 0.5);
});

await test('Monk scale: each orb maps to itself', () => {
  ['#f6ede4', '#d7bd96', '#604134', '#292420'].forEach((hex, i) => assert.equal(nearestMonk(hexToLab(hex)).level, [1, 5, 8, 10][i]));
});

await test('White paper corrects a yellow light cast on skin', () => {
  // Synthetic photo: left half white paper, right half skin, both under a warm yellow cast.
  const W = 200, H = 120, cast = [1.0, 0.93, 0.72];
  const skinTrue = { r: 160, g: 120, b: 92 }; // a medium Indian skin tone
  const data = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    const base = x < W / 2 ? [222, 222, 222] : [skinTrue.r, skinTrue.g, skinTrue.b];
    base.forEach((c, k) => { data[i + k] = linearToSrgb(srgbToLinear(c) * cast[k]); });
    data[i + 3] = 255;
  }
  const lm = Array.from({ length: 478 }, () => ({ x: 0.75, y: 0.5, z: 0, visibility: 1 }));
  lm[234] = { x: 0.55, y: 0.5, z: 0, visibility: 1 }; lm[454] = { x: 0.95, y: 0.5, z: 0, visibility: 1 };
  const skin = analyseSkin({ width: W, height: H, data, colorSpace: 'srgb' } as ImageData, lm, null);
  assert.equal(skin.reference, 'paper');
  // Paper is mapped to near-white, so compare hue (undertone signal) rather than absolute lightness.
  const trueHue = (() => { const l = hexToLab('#a0785c'); return (Math.atan2(l.b, l.a) * 180) / Math.PI; })();
  assert.ok(Math.abs(skin.hue - trueHue) < 4, `hue ${skin.hue.toFixed(1)} vs true ${trueHue.toFixed(1)}`);
});

await test('Quiz answers pull the undertone', () => {
  const skin = { photoWarmth: 0, reference: 'background', hue: 55, chroma: 25 } as Parameters<typeof combineUndertone>[0];
  assert.equal(combineUndertone(skin, { veins: 'green', jewellery: 'gold', sun: 'tan', white: 'cream' }).undertone, 'warm');
  assert.equal(combineUndertone(skin, { veins: 'blue', jewellery: 'silver', sun: 'burn', white: 'bright' }).undertone, 'cool');
  assert.equal(combineUndertone(skin, emptyQuiz).undertone, 'neutral');
});

await test('Body shapes from measurements (inches)', () => {
  const s = (bust: number, waist: number, hip: number, st: 'women' | 'men' = 'women') => shapeFromMeasurements({ unit: 'in', bust, waist, hip }, st);
  assert.equal(s(36, 26, 37), 'hourglass');
  assert.equal(s(34, 28, 40), 'pear');
  assert.equal(s(40, 39, 39), 'apple');
  assert.equal(s(34, 29, 35), 'rectangle');
  assert.equal(s(40, 30, 36), 'invertedTriangle');
  assert.equal(s(40, 35, 38, 'men'), 'trapezoid');
  assert.equal(s(44, 34, 38, 'men'), 'invertedTriangle');
  assert.equal(s(40, 40, 41, 'men'), 'oval');
  assert.equal(analyseBody({ unit: 'cm', height: 150, bust: 86, waist: 66, hip: 90 }, null, 'women')?.height, 'petite');
});

await test('Every face shape and body shape has advice with searchable tips', () => {
  for (const f of FACE_SHAPES) for (const st of ['women', 'men'] as const) {
    const g = faceAdvice(f, st);
    assert.ok(g.length >= 3 && g.every((x) => x.great.length > 0), `${f}/${st}`);
  }
  for (const b of ['hourglass', 'pear', 'apple', 'rectangle', 'invertedTriangle'] as const) {
    const g = bodyAdviceFor(b, 'women');
    assert.equal(g.length, 8);
    assert.ok(g.every((x) => x.great.some((t) => t.query)), b);
  }
  for (const b of ['trapezoid', 'invertedTriangle', 'rectangle', 'triangle', 'oval'] as const) assert.equal(bodyAdviceFor(b, 'men').length, 4);
});

await test('Palette grid covers every depth x undertone', () => {
  assert.equal(PALETTES.length, 9);
  for (const d of ['light', 'medium', 'deep'] as const) for (const u of ['warm', 'neutral', 'cool', 'olive'] as const) assert.ok(paletteFor(d, u));
});

const profile: Profile = {
  about: { styling: 'women', occupation: 'teacher', occasions: ['work', 'festive'], climate: 'humid', budget: 'mid', wear: 'indian' },
  face: { shape: 'round', detected: ['round', 'oval'], scores: Object.fromEntries(FACE_SHAPES.map((s) => [s, 1 / 6])) as never, confidence: 'fair', overridden: false },
  colour: { monk: 6, depth: 'medium', undertone: 'warm', contrast: 'high', certainty: 'good', palette: paletteFor('medium', 'warm'), skinHex: '#a07e56' },
  body: { shape: 'pear', detected: 'pear', source: 'measurements', confidence: 'good', height: 'petite', legs: null, overridden: false },
};

await test('A teacher in Chennai who wears Indian clothes gets Indian-only body advice plus context', () => {
  const r = recommend(profile);
  assert.ok(r.groups.filter((g) => g.section === 'western').length === 0);
  assert.ok(r.groups.some((g) => g.id === 'kurtas' && g.great.some((t) => t.label.includes('A-line'))));
  assert.ok(r.context.some((t) => t.label.includes('cotton')));
  assert.equal(searchPhrase({ label: 'x', query: 'a-line kurta' }, 'women', 'Haldi (mustard)'), 'haldi women a-line kurta');
});

await test('Product scoring prefers the right cut in the right colour, within budget', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'roop-'));
  fs.mkdirSync(path.join(dir, 'data/products'), { recursive: true });
  const mk = (id: string, colour: string, shape: string, price: number) => ({ id, source: 'test', title: `${shape} kurta`, brand: `B${id}`, price, mrp: price * 2, url: '#', image: null, gender: 'Women', category: 'kurtas', colour, specs: { Shape: shape }, rating: 4.2, ratingCount: 100, inStock: true });
  fs.writeFileSync(path.join(dir, 'data/products/test.json'), JSON.stringify([mk('1', 'Mustard', 'A-Line', 1500), mk('2', 'Fuchsia', 'A-Line', 1500), mk('3', 'Mustard', 'Straight', 1500), mk('4', 'Mustard', 'A-Line', 9000)]));
  const cwd = process.cwd();
  process.chdir(dir);
  const { matchProducts } = await import('../server/products.ts');
  const pal = paletteFor('medium', 'warm');
  const res = matchProducts({ styling: 'women', budget: [1000, 3000], palette: { best: pal.best.map((s) => s.hex), avoid: pal.avoid.map((s) => s.hex) }, groups: [{ category: 'kurtas', targets: [{ Shape: ['A-Line', 'Anarkali'] }], queries: [] }] });
  process.chdir(cwd);
  const order = res.byCategory.kurtas.map((p) => p.id);
  assert.equal(order[0], '1', `order ${order}`); // A-line, mustard, in budget
  assert.ok(order.indexOf('2') > order.indexOf('1'), 'fuchsia (an avoid colour) ranks below mustard');
  assert.ok(order.indexOf('4') > 0, 'out-of-budget ranks lower');
});

console.log(`\n${passed} passed`);
