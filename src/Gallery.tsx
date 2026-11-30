// Visual QA page: every illustration, and every rule tip with the art it maps to. Open /#gallery
import { FACE_SHAPES } from './lib/face';
import { MEN_SHAPES, WOMEN_SHAPES } from './lib/body';
import { faceAdvice } from './rules/face';
import { bodyAdviceFor } from './rules/body';
import { Art, BodyArt, FaceArt, artFor, type ArtTheme } from './art';
import { HairArt } from './art/people';
import { EarringArt, GlassesArt, METAL } from './art/accessories';

const theme: ArtTheme = { fill: '#127a7a', metal: METAL.gold, skin: '#c99a72' };
const tile = { display: 'flex', flexDirection: 'column' as const, alignItems: 'center', gap: 4, fontSize: 11, width: 92 };

export default function Gallery() {
  const frames = ['rectangle', 'square', 'round', 'oval', 'catEye', 'aviator', 'wayfarer', 'browline', 'rimless', 'oversized', 'narrow', 'heavySquare', 'bottomHeavy', 'clear', 'heavyTop'] as const;
  const earrings = ['stud', 'hoop', 'smallHoop', 'jhumka', 'longJhumka', 'shortJhumka', 'chandbali', 'teardrop', 'linear', 'chandelier', 'geometric', 'cluster', 'earCuff'] as const;
  const hair = ['longLayers', 'lob', 'chinBob', 'bluntBob', 'pixie', 'sideFringe', 'curtainBangs', 'waves', 'crownVolume', 'sleekBack', 'bluntFringe', 'longFlat', 'tuckedBehindEars', 'centrePart', 'quiff', 'crew', 'sidePart', 'buzz', 'texturedFringe', 'longerSides', 'bowl', 'fullBeard', 'boxedBeard', 'stubble', 'pointedBeard', 'goatee'] as const;
  const groups = [
    ...FACE_SHAPES.flatMap((f) => (['women', 'men'] as const).flatMap((st) => faceAdvice(f, st).map((g) => ({ key: `${f}/${st}/${g.id}`, g, st })))),
    ...WOMEN_SHAPES.flatMap((b) => bodyAdviceFor(b, 'women').map((g) => ({ key: `${b}/women/${g.id}`, g, st: 'women' as const }))),
    ...MEN_SHAPES.flatMap((b) => bodyAdviceFor(b, 'men').map((g) => ({ key: `${b}/men/${g.id}`, g, st: 'men' as const }))),
  ];
  let missing = 0;
  const sections = groups.map(({ key, g, st }) => (
    <div key={key} className="card flat" style={{ marginBottom: 10 }}>
      <b className="small">{key}</b>
      <div className="row wrap" style={{ alignItems: 'flex-start', gap: 14, marginTop: 6 }}>
        {[...g.great.map((t) => ({ t, skip: false })), ...g.skip.map((t) => ({ t, skip: true }))].map(({ t, skip }) => {
          const arts = artFor(g.id, t, st);
          if (!arts.length) missing++;
          return (
            <div key={t.label} style={{ width: 200, fontSize: 11, opacity: skip ? 0.6 : 1 }}>
              <div className="row" style={{ gap: 2, minHeight: 60, background: arts.length ? 'transparent' : '#fde2dd' }}>
                {arts.map((a, i) => <div key={i} style={{ width: 64 }}><Art spec={a} theme={theme} /></div>)}
              </div>
              <div>{skip ? '✕ ' : '✓ '}{t.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  ));
  return (
    <div style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <h1>Illustration gallery</h1>
      <p className="muted">Tips without art: <b id="missing-count">{missing}</b></p>
      <h2>Faces</h2>
      <div className="row wrap">{FACE_SHAPES.map((f) => <div key={f} style={tile}><FaceArt shape={f} skin={theme.skin} guides />{f}</div>)}</div>
      <h2>Bodies</h2>
      <div className="row wrap">{WOMEN_SHAPES.map((b) => <div key={b} style={tile}><BodyArt shape={b} styling="women" skin={theme.skin} guides />{b}</div>)}</div>
      <div className="row wrap">{MEN_SHAPES.map((b) => <div key={b} style={tile}><BodyArt shape={b} styling="men" skin="#a0785c" />{b}</div>)}</div>
      <h2>Glasses</h2>
      <div className="row wrap">{frames.map((f) => <div key={f} style={{ ...tile, width: 120 }}><GlassesArt frame={f} />{f}</div>)}</div>
      <h2>Earrings</h2>
      <div className="row wrap">{earrings.map((e) => <div key={e} style={{ ...tile, width: 60 }}><EarringArt type={e} />{e}</div>)}</div>
      <h2>Hair</h2>
      <div className="row wrap">{hair.map((h) => <div key={h} style={tile}><HairArt style={h} skin={theme.skin} />{h}</div>)}</div>
      <h2>Every tip</h2>
      {sections}
    </div>
  );
}
