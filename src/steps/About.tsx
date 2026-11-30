import type { Dispatch, SetStateAction } from 'react';
import type { About } from '../lib/recommend';
import { BUDGETS, OCCASIONS, type Budget, type Climate, type Occasion, type Occupation } from '../rules/context';
import { BodyArt } from '../art';
import { BottomsArt, GarmentArt } from '../art/garments';
import { ICONS } from '../art/icons';

const JOBS: [Occupation, string][] = [
  ['corporate', 'Office'], ['teacher', 'Teacher'], ['clinician', 'Doctor / nurse'], ['creative', 'Creative'],
  ['student', 'Student'], ['home', 'Home / WFH'], ['field', 'Sales / field'], ['other', 'Other'],
];
const WEATHER: [Climate, string, keyof typeof ICONS][] = [['humid', 'Hot & humid', 'humid'], ['dry', 'Hot & dry', 'dry'], ['moderate', 'Mild', 'mild'], ['cold', 'Cold', 'cold']];

export function AboutStep({ about, setAbout, onNext }: { about: About; setAbout: Dispatch<SetStateAction<About>>; onNext: () => void }) {
  // Functional updates: each tap builds on the latest answers, so quick taps never undo each other.
  const set = <K extends keyof About>(k: K, v: About[K]) => setAbout((a) => ({ ...a, [k]: v }));
  const toggleOcc = (o: Occasion) => setAbout((a) => ({ ...a, occasions: a.occasions.includes(o) ? a.occasions.filter((x) => x !== o) : [...a.occasions, o] }));
  const fill = '#127a7a';
  const kurta = <GarmentArt spec={{ sil: 'aLine', neck: about.styling === 'men' ? 'mandarin' : 'round', sleeve: 'threeQuarter', hem: 106, male: about.styling === 'men', details: about.styling === 'men' ? ['placket'] : [] }} fill={fill} />;
  const western = about.styling === 'men'
    ? <GarmentArt spec={{ sil: 'straight', neck: 'shirtCollar', sleeve: 'full', hem: 78, male: true, details: ['buttons'] }} fill={fill} />
    : <GarmentArt spec={{ sil: 'fitted', neck: 'v', sleeve: 'short', hem: 68 }} fill={fill} />;

  return (
    <div className="stack-lg">
      <h2>About you</h2>

      <div className="q">
        <span className="q-title">Style me in</span>
        <div className="pick-grid two">
          {(['women', 'men'] as const).map((st) => (
            <button key={st} className={`pick ${about.styling === st ? 'on' : ''}`} onClick={() => set('styling', st)}>
              <span className="pick-art"><BodyArt shape={st === 'women' ? 'hourglass' : 'trapezoid'} styling={st} /></span>
              {st === 'women' ? 'Womenswear' : 'Menswear'}
            </button>
          ))}
        </div>
      </div>

      <div className="q">
        <span className="q-title">You mostly wear</span>
        <div className="pick-grid">
          <button className={`pick ${about.wear === 'indian' ? 'on' : ''}`} onClick={() => set('wear', 'indian')}><span className="pick-art">{kurta}</span>Indian</button>
          <button className={`pick ${about.wear === 'western' ? 'on' : ''}`} onClick={() => set('wear', 'western')}><span className="pick-art">{western}<BottomsArt style="straight" denim fill="#4a6e9c" /></span>Western</button>
          <button className={`pick ${about.wear === 'both' ? 'on' : ''}`} onClick={() => set('wear', 'both')}><span className="pick-art">{kurta}{western}</span>Both</button>
        </div>
      </div>

      <div className="q">
        <span className="q-title">Your work</span>
        <div className="chips">
          {JOBS.map(([k, label]) => <button key={k} className={`chip ${about.occupation === k ? 'on' : ''}`} onClick={() => set('occupation', k)}>{label}</button>)}
        </div>
      </div>

      <div className="q">
        <span className="q-title">Dressing for <span className="muted small" style={{ fontWeight: 400 }}>(pick any)</span></span>
        <div className="chips">
          {(Object.keys(OCCASIONS) as Occasion[]).map((o) => <button key={o} className={`chip ${about.occasions.includes(o) ? 'on' : ''}`} onClick={() => toggleOcc(o)}>{OCCASIONS[o]}</button>)}
        </div>
      </div>

      <div className="q">
        <span className="q-title">Your weather</span>
        <div className="pick-grid four">
          {WEATHER.map(([k, label, icon]) => (
            <button key={k} className={`pick ${about.climate === k ? 'on' : ''}`} onClick={() => set('climate', k)}>
              <span className="pick-art" style={{ height: 40 }}>{ICONS[icon]}</span>{label}
            </button>
          ))}
        </div>
      </div>

      <div className="q">
        <span className="q-title">Budget per piece</span>
        <div className="chips">
          {(Object.keys(BUDGETS) as Budget[]).map((b) => <button key={b} className={`chip ${about.budget === b ? 'on' : ''}`} onClick={() => set('budget', b)}>{BUDGETS[b]}</button>)}
        </div>
      </div>

      <div className="footer-cta"><div><button className="btn block" onClick={onNext}>Next: selfie</button></div></div>
    </div>
  );
}
