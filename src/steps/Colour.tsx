import { useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react';
import { drapeCandidates, type Palette } from '../lib/palettes';
import { combineUndertone, type QuizAnswers, type SkinAnalysis } from '../lib/skin';
import { ICONS } from '../art/icons';

const dot = (c: string) => <span className="dot" style={{ background: c }} />;
const dots = (...c: string[]) => <span className="dots">{c.map((x) => <span key={x} className="dot" style={{ background: x }} />)}</span>;
const metal = (c: string, ring: string) => <span className="dot" style={{ background: `radial-gradient(circle at 35% 35%, #fff8, transparent 45%), ${c}`, boxShadow: `inset 0 0 0 3px ${ring}` }} />;

const QUESTIONS: { key: keyof QuizAnswers; q: string; options: [string, string, ReactNode][] }[] = [
  { key: 'veins', q: 'Your wrist veins look', options: [['blue', 'Blue / purple', dots('#5b6fb5', '#7b5aa6')], ['green', 'Green', dot('#5e8a5a')], ['both', 'Can\'t tell', dots('#5b6fb5', '#5e8a5a')]] },
  { key: 'jewellery', q: 'Which metal suits you', options: [['gold', 'Gold', metal('#d4a93c', '#b88a22')], ['silver', 'Silver', metal('#c9ccd2', '#9aa0a8')], ['both', 'Both', dots('#d4a93c', '#c9ccd2')]] },
  { key: 'sun', q: 'In the sun you', options: [['burn', 'Burn', <span style={{ height: 36, width: 36 }}>{ICONS.burn}</span>], ['tan', 'Tan', <span style={{ height: 36, width: 36 }}>{ICONS.tan}</span>], ['both', 'Both', <span style={{ height: 36, width: 36 }}>{ICONS.both}</span>]] },
  { key: 'white', q: 'Better near your face', options: [['bright', 'Bright white', dot('#ffffff')], ['cream', 'Cream', dot('#f3e6cc')], ['both', 'Same', dots('#ffffff', '#f3e6cc')]] },
];

/** Undertone quiz (four taps), then a virtual drape so the person picks the palette by eye. */
export function ColourStep({ skin, cropUrl, quiz, setQuiz, onDone }: {
  skin: SkinAnalysis; cropUrl: string; quiz: QuizAnswers; setQuiz: Dispatch<SetStateAction<QuizAnswers>>;
  onDone: (palette: Palette, undertone: ReturnType<typeof combineUndertone>) => void;
}) {
  const [phase, setPhase] = useState<'quiz' | 'drape'>('quiz');
  const answered = QUESTIONS.filter((q) => quiz[q.key]).length;
  const tone = useMemo(() => combineUndertone(skin, quiz), [skin, quiz]);
  const candidates = useMemo(() => drapeCandidates(skin.depth, tone.undertone), [skin.depth, tone.undertone]);
  const [activePalette, setActivePalette] = useState(0);
  const [swatch, setSwatch] = useState(0);

  if (phase === 'quiz') {
    return (
      <div className="stack-lg">
        <div>
          <h2>Your undertone</h2>
          <p className="lede">Four quick taps. Cameras struggle with undertone.</p>
        </div>
        {QUESTIONS.map((q) => (
          <div key={q.key} className="q">
            <span className="q-title">{q.q}</span>
            <div className="pick-grid">
              {q.options.map(([v, label, art]) => (
                <button key={v} className={`pick ${quiz[q.key] === v ? 'on' : ''}`} onClick={() => setQuiz((x) => ({ ...x, [q.key]: v } as QuizAnswers))}>
                  <span className="pick-art" style={{ height: 38 }}>{art}</span>{label}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="footer-cta"><div>
          <button className="btn block" onClick={() => { setActivePalette(0); setSwatch(0); setPhase('drape'); }}>
            {answered < 4 ? `Continue (${answered}/4)` : 'See your colours'}
          </button>
        </div></div>
      </div>
    );
  }

  const pal = candidates[activePalette];
  const colour = pal.best[swatch] ?? pal.best[0];
  return (
    <div className="stack-lg">
      <div>
        <h2>Try your colours</h2>
        <p className="lede">Tap colours. Pick the set where your skin looks clear, not grey.</p>
      </div>
      <div className="seg">
        {candidates.map((c, i) => (
          <button key={c.id} className={i === activePalette ? 'on' : ''} onClick={() => { setActivePalette(i); setSwatch(0); }}>
            {c.name}{i === 0 ? ' ★' : ''}
          </button>
        ))}
      </div>
      <div className="drape" style={{ backgroundColor: colour.hex }}>
        {cropUrl ? <img src={cropUrl} alt="Your face against the selected colour" /> : <span className="drape-label" style={{ position: 'static', transform: 'none' }}>Retake your selfie to see your face here</span>}
        <span className="drape-label">{colour.name}</span>
      </div>
      <div className="swatches">
        {pal.best.map((s, i) => (
          <button key={s.hex} className={`swatch ${i === swatch ? 'sel' : ''}`} style={{ background: s.hex }} onClick={() => setSwatch(i)} aria-label={s.name}>
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      <p className="small muted" style={{ margin: 0 }}>★ Our read: {skin.depth}, {tone.undertone} ({tone.certainty} certainty).</p>
      <div className="footer-cta"><div>
        <button className="btn ghost" onClick={() => setPhase('quiz')}>Back</button>
        <button className="btn block" onClick={() => onDone(pal, tone)}>{pal.name} suits me</button>
      </div></div>
    </div>
  );
}
