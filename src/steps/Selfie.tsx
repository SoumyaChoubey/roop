import { useEffect, useRef, useState } from 'react';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { analyseFace, type FaceAnalysis } from '../lib/face';
import { analyseSkin, type SkinAnalysis } from '../lib/skin';
import { detectFace, fileToCanvas, pixels, segment } from '../lib/vision';
import { FACE_LABEL } from '../rules/face';
import { ICONS } from '../art/icons';
import { CameraCapture, cameraSupported } from './Camera';
import { FaceArt } from '../art';
import { FACE_SHAPES, type FaceShape } from '../lib/face';

export type SelfieResult = {
  canvas: HTMLCanvasElement;
  lm: NormalizedLandmark[];
  face: FaceAnalysis;
  skin: SkinAnalysis;
  cropUrl: string;
  multipleFaces: boolean;
};

export function SelfieStep({ result, setResult, onNext, face, onFace, earlier = false }: {
  result: SelfieResult | null; setResult: (r: SelfieResult | null) => void; onNext: () => void; face: FaceShape | null; onFace: (s: FaceShape) => void;
  earlier?: boolean; // results from an earlier selfie this session (the photo itself isn't kept)
}) {
  const [busy, setBusy] = useState(false);
  const [camOpen, setCamOpen] = useState(false);
  const [native, setNative] = useState(!cameraSupported());
  // In-page camera keeps the page alive; the phone's camera app is only a fallback.
  const openCamera = () => (native ? cameraRef.current?.click() : setCamOpen(true));
  const [error, setError] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handle(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const canvas = await fileToCanvas(file, 1280);
      const { faces } = await detectFace(canvas);
      if (!faces.length) throw new Error('We couldn\'t find a face. Try a front-facing photo in good light.');
      const lm = faces[0];
      const mask = await segment(canvas);
      const face = analyseFace(lm, canvas.width, canvas.height, mask);
      const skin = analyseSkin(pixels(canvas), lm, mask);
      const crop = document.createElement('canvas');
      crop.width = Math.round(face.box.w);
      crop.height = Math.round(face.box.h);
      crop.getContext('2d')!.drawImage(canvas, face.box.x, face.box.y, face.box.w, face.box.h, 0, 0, crop.width, crop.height);
      setResult({ canvas, lm, face, skin, cropUrl: crop.toDataURL('image/jpeg', 0.9), multipleFaces: faces.length > 1 });
    } catch (e) {
      setError((e as Error).message || 'Something went wrong while reading the photo.');
    } finally {
      setBusy(false);
      if (cameraRef.current) cameraRef.current.value = '';
      if (fileRef.current) fileRef.current.value = '';
    }
  }

  return (
    <div className="stack-lg">
      <div>
        <h2>Your selfie</h2>
        <p className="lede">One photo for your face shape and colouring.</p>
      </div>

      {!result && (
        <div className="pick-grid four">
          {([['daylight', 'Face a window'], ['paper', 'Hold white paper'], ['hairBack', 'Hair off forehead'], ['noFilter', 'No filters']] as const).map(([icon, label]) => (
            <div key={icon} className="pick" style={{ cursor: 'default' }}><span className="pick-art" style={{ height: 44 }}>{ICONS[icon]}</span>{label}</div>
          ))}
        </div>
      )}

      {result && <Overlay result={result} />}
      {!result && earlier && <div className="ok small">Your earlier selfie results are saved for this session. Photos aren't kept, so retake if you'd like to see it again.</div>}

      {error && <div className="err">{error}</div>}
      {result?.multipleFaces && <div className="warn">We found more than one face and used the largest. A photo of just you works best.</div>}
      {result && [...result.face.warnings, ...result.skin.warnings].map((w) => <div key={w} className="warn">{w}</div>)}

      {result && (
        <div className="card flat stack">
          <div className="row">
            <span className="q-title">Your face shape</span>
            <span className="spacer" />
            <span className={`badge ${result.face.confidence}`}>{result.face.confidence} confidence</span>
          </div>
          <div className="pick-grid six">
            {[...FACE_SHAPES].sort((a, b) => result.face.scores[b] - result.face.scores[a]).map((s) => (
              <button key={s} className={`pick ${(face ?? result.face.top[0]) === s ? 'on' : ''} ${s === result.face.top[0] ? 'ours' : ''}`} onClick={() => onFace(s)} style={{ padding: '6px 2px', position: 'relative' }}>
                <span className="pick-art" style={{ height: 52 }}><FaceArt shape={s} skin={result.skin.hex} /></span>
                <span style={{ fontSize: 11.5 }}>{FACE_LABEL[s].replace(' (long)', '')}</span>
                <small>{Math.round(result.face.scores[s] * 100)}%</small>
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: 0 }}>★ is our best match. Tap another if it looks more like you.</p>
        </div>
      )}

      <input ref={cameraRef} type="file" accept="image/*" capture="user" hidden onChange={(e) => handle(e.target.files?.[0])} />
      {camOpen && (
        <CameraCapture facing="user" guide="face"
          onCapture={(f) => { setCamOpen(false); handle(f); }}
          onCancel={() => setCamOpen(false)}
          onUnavailable={(why) => { setCamOpen(false); setNative(true); setError(`${why} Tap "Take a selfie" again to use your camera app, or Upload a photo.`); }} />
      )}
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => handle(e.target.files?.[0])} />

      <div className="footer-cta">
        <div>
          {busy ? (
            <button className="btn block" disabled><span className="spinner" /> Reading your photo…</button>
          ) : result ? (
            <>
              <button className="btn ghost" onClick={openCamera}>Retake</button>
              <button className="btn block" onClick={onNext}>Looks right, continue</button>
            </>
          ) : earlier ? (
            <>
              <button className="btn ghost" onClick={openCamera}>Retake</button>
              <button className="btn block" onClick={onNext}>Keep my earlier results</button>
            </>
          ) : (
            <>
              <button className="btn ghost" onClick={() => fileRef.current?.click()}>Upload</button>
              <button className="btn block" onClick={openCamera}>Take a selfie</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/** The photo with what we measured drawn on top: face widths, length and the skin sample spots. */
function Overlay({ result }: { result: SelfieResult }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const { canvas, lm } = result;
    c.width = canvas.width;
    c.height = canvas.height;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(canvas, 0, 0);
    const W = canvas.width, H = canvas.height;
    const p = (i: number) => [lm[i].x * W, lm[i].y * H] as const;
    const scale = Math.max(1.5, W / 500);
    const line = (a: number, b: number, label: string, color = '#ffffff') => {
      const [x1, y1] = p(a), [x2, y2] = p(b);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2 * scale;
      ctx.setLineDash([6 * scale, 4 * scale]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `600 ${11 * scale}px system-ui`;
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(x1, x2) + 6 * scale, ly = (y1 + y2) / 2;
      ctx.fillRect(lx - 3 * scale, ly - 10 * scale, tw + 6 * scale, 14 * scale);
      ctx.fillStyle = color;
      ctx.fillText(label, lx, ly + 1 * scale);
    };
    // Face outline.
    const oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    oval.forEach((i, k) => { const [x, y] = p(i); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.closePath(); ctx.stroke();
    line(103, 332, 'forehead');
    line(234, 454, 'cheekbones');
    line(172, 397, 'jaw');
    line(10, 152, 'length', '#f6c35b');
    // Skin sample spots.
    ctx.strokeStyle = '#f6c35b';
    ctx.lineWidth = 2 * scale;
    for (const i of [50, 280, 151, 101, 330]) {
      const [x, y] = p(i);
      ctx.beginPath(); ctx.arc(x, y, 6 * scale, 0, Math.PI * 2); ctx.stroke();
    }
  }, [result]);
  return <div className="photo-wrap"><canvas ref={ref} /></div>;
}
