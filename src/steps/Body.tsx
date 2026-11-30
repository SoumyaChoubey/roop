import { useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { analysePhoto, BODY_LABEL, MEN_SHAPES, WOMEN_SHAPES, type BodyShape, type Measurements, type PhotoBody, type Styling } from '../lib/body';
import { detectPose, fileToCanvas } from '../lib/vision';
import { BodyArt } from '../art';
import { ICONS } from '../art/icons';
import { CameraCapture, cameraSupported } from './Camera';

const HINT: Record<BodyShape, string> = {
  hourglass: 'Bust and hips even, defined waist', pear: 'Hips wider than shoulders', apple: 'Fuller through the middle',
  rectangle: 'Shoulders, waist, hips similar', invertedTriangle: 'Shoulders wider than hips',
  trapezoid: 'Shoulders a little wider than waist', triangle: 'Hips wider than chest', oval: 'Fuller through the middle',
};

// Height bands → a representative height, so the advice can use petite / average / tall.
const HEIGHTS: Record<Styling, [string, number][]> = {
  women: [['Under 5\'2"', 152], ['5\'2"–5\'7"', 163], ['Over 5\'7"', 175]],
  men: [['Under 5\'6"', 162], ['5\'6"–6\'0"', 175], ['Over 6\'0"', 188]],
};

type Mode = 'pick' | 'measure' | 'photo';

export function BodyStep({ styling, skin, m, setM, picked, setPicked, photo, setPhoto, onNext, onSkip }: {
  styling: Styling; skin: string; m: Measurements; setM: Dispatch<SetStateAction<Measurements>>;
  picked: BodyShape | null; setPicked: (s: BodyShape | null) => void;
  photo: { body: PhotoBody | null; url: string } | null; setPhoto: (p: { body: PhotoBody | null; url: string } | null) => void;
  onNext: () => void; onSkip: () => void;
}) {
  const [mode, setMode] = useState<Mode>(m.bust && m.waist && m.hip ? 'measure' : photo ? 'photo' : 'pick');
  const [clothing, setClothing] = useState<'fitted' | 'loose'>('fitted');
  const [busy, setBusy] = useState(false);
  const [camOpen, setCamOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const shapes = styling === 'women' ? WOMEN_SHAPES : MEN_SHAPES;
  const u = m.unit;
  const num = (k: keyof Measurements) => (e: React.ChangeEvent<HTMLInputElement>) => { const v = e.target.value; setM((x) => ({ ...x, [k]: v === '' ? undefined : Number(v) })); };
  const heightCm = m.height ? (u === 'in' ? m.height * 2.54 : m.height) : null;
  const band = heightCm ? HEIGHTS[styling].findIndex(([, h], i, arr) => i === arr.length - 1 || heightCm < (h + arr[i + 1][1]) / 2) : -1;
  const hasMeasures = Boolean(m.bust && m.waist && m.hip);
  const ready = (mode === 'pick' && picked) || (mode === 'measure' && hasMeasures) || (mode === 'photo' && photo);

  async function handle(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const canvas = await fileToCanvas(file, 1024);
      const { landmarks, mask } = await detectPose(canvas);
      if (!landmarks || !mask) throw new Error('We couldn\'t find a full body. Stand back so you\'re fully in the frame.');
      const body = analysePhoto(landmarks, mask, canvas.width, canvas.height, clothing);
      if (!body) throw new Error('We couldn\'t see your shoulders and hips clearly. Try a front-facing photo against a plain wall.');
      setPhoto({ body, url: canvas.toDataURL('image/jpeg', 0.8) });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="stack-lg">
      <h2>Your body shape</h2>

      <div className="seg">
        <button className={mode === 'pick' ? 'on' : ''} onClick={() => setMode('pick')}>Pick a shape</button>
        <button className={mode === 'measure' ? 'on' : ''} onClick={() => setMode('measure')}>Measurements</button>
        <button className={mode === 'photo' ? 'on' : ''} onClick={() => setMode('photo')}>Photo</button>
      </div>

      {mode === 'pick' && (
        <div className="q">
          <span className="q-title">Which looks most like you?</span>
          <div className={`pick-grid ${shapes.length === 5 ? 'three' : ''}`}>
            {shapes.map((s) => (
              <button key={s} className={`pick tall ${picked === s ? 'on' : ''}`} onClick={() => setPicked(s)}>
                <span className="pick-art"><BodyArt shape={s} styling={styling} skin={skin} /></span>
                {BODY_LABEL[s].replace(/ \(.*\)/, '')}
                <small>{HINT[s]}</small>
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: 0 }}>Not sure? Measurements are more accurate.</p>
        </div>
      )}

      {mode === 'measure' && (
        <div className="q">
          <div className="row">
            <span className="art-hero" style={{ height: 120, width: 80 }}><BodyArt shape={styling === 'women' ? 'hourglass' : 'trapezoid'} styling={styling} skin={skin} guides /></span>
            <div className="stack small muted" style={{ gap: 4 }}>
              <span><b style={{ color: 'var(--ink)' }}>{styling === 'women' ? 'Bust' : 'Chest'}</b>: fullest point</span>
              <span><b style={{ color: 'var(--ink)' }}>Waist</b>: narrowest point</span>
              <span><b style={{ color: 'var(--ink)' }}>Hips</b>: fullest point</span>
              <span>Snug tape, not tight. Your tailor's blouse numbers work too.</span>
            </div>
          </div>
          <div className="row">
            <span className="spacer" />
            <div className="seg" style={{ width: 120 }}>
              <button className={u === 'in' ? 'on' : ''} onClick={() => setM((x) => ({ ...x, unit: 'in' }))}>in</button>
              <button className={u === 'cm' ? 'on' : ''} onClick={() => setM((x) => ({ ...x, unit: 'cm' }))}>cm</button>
            </div>
          </div>
          <div className="pick-grid">
            {(['bust', 'waist', 'hip'] as const).map((k) => (
              <div key={k} className="field">
                <label htmlFor={k}>{k === 'bust' ? (styling === 'women' ? 'Bust' : 'Chest') : k === 'hip' ? 'Hips' : 'Waist'}</label>
                <input id={k} className="input" inputMode="decimal" type="number" value={m[k] ?? ''} onChange={num(k)} placeholder={u} />
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === 'photo' && (
        <div className="q">
          <div className="pick-grid">
            {([['camera', 'Full length, front on'], ['tape', 'Arms slightly out'], ['daylight', 'Plain wall, good light']] as const).map(([icon, label]) => (
              <div key={icon} className="pick" style={{ cursor: 'default' }}><span className="pick-art" style={{ height: 40 }}>{ICONS[icon]}</span>{label}</div>
            ))}
          </div>
          <span className="q-title">You're wearing</span>
          <div className="seg">
            <button className={clothing === 'fitted' ? 'on' : ''} onClick={() => setClothing('fitted')}>Fitted clothes</button>
            <button className={clothing === 'loose' ? 'on' : ''} onClick={() => setClothing('loose')}>Kurta / saree / loose</button>
          </div>
          {photo && (
            <div className="row" style={{ alignItems: 'flex-start' }}>
              {photo.url && <img src={photo.url} alt="Your full-length photo" style={{ width: 80, borderRadius: 10 }} />}
              <div className="stack small" style={{ gap: 6 }}>
                <span className="ok">Photo read.</span>
                {photo.body?.warnings.map((w) => <span key={w} className="warn">{w}</span>)}
              </div>
            </div>
          )}
          {error && <div className="err">{error}</div>}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => handle(e.target.files?.[0])} />
          {busy ? (
            <button className="btn ghost" disabled><span className="spinner dark" /> Reading…</button>
          ) : (
            <div className="row">
              {cameraSupported() && <button className="btn block" onClick={() => setCamOpen(true)}>{photo ? 'Retake with camera' : 'Take a photo (10s timer)'}</button>}
              <button className="btn ghost" onClick={() => fileRef.current?.click()}>{photo ? 'Choose another' : 'Upload'}</button>
            </div>
          )}
          {camOpen && (
            <CameraCapture facing="environment" guide="body"
              onCapture={(f) => { setCamOpen(false); handle(f); }}
              onCancel={() => setCamOpen(false)}
              onUnavailable={(why) => { setCamOpen(false); setError(`${why} Use Upload to pick a photo instead.`); }} />
          )}
        </div>
      )}

      <div className="q">
        <span className="q-title">Your height</span>
        <div className="chips">
          {HEIGHTS[styling].map(([label, cm], i) => (
            <button key={label} className={`chip ${band === i ? 'on' : ''}`} onClick={() => setM((x) => ({ ...x, height: x.unit === 'in' ? Math.round(cm / 2.54) : cm }))}>{label}</button>
          ))}
        </div>
      </div>

      <div className="footer-cta"><div>
        <button className="btn ghost" onClick={onSkip}>Skip</button>
        <button className="btn block" disabled={!ready} onClick={onNext}>See my style guide</button>
      </div></div>
    </div>
  );
}
