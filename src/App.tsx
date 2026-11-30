import { useEffect, useMemo, useState } from 'react';
import { analyseBody, type BodyShape, type Measurements, type PhotoBody } from './lib/body';
import type { FaceAnalysis, FaceShape } from './lib/face';
import { PALETTES, paletteFor } from './lib/palettes';
import type { Profile, About } from './lib/recommend';
import { clearSession, useSessionState } from './lib/session';
import { combineUndertone, emptyQuiz, type QuizAnswers, type SkinAnalysis } from './lib/skin';
import { loadFace, loadSegmenter } from './lib/vision';
import { AboutStep } from './steps/About';
import { BodyStep } from './steps/Body';
import { ColourStep } from './steps/Colour';
import { Results } from './steps/Results';
import { SelfieStep, type SelfieResult } from './steps/Selfie';
import { Welcome } from './steps/Welcome';

type Step = 'welcome' | 'about' | 'selfie' | 'colour' | 'body' | 'results';
const ORDER: Step[] = ['welcome', 'about', 'selfie', 'colour', 'body', 'results'];

// Demo mode (#demo or #demo:body): a sample profile without photos, for reviewing the screens and showing stylists.
const DEMO = location.hash.startsWith('#demo');
const DEMO_FACE: Profile['face'] = { shape: 'oval', detected: ['oval', 'heart'], scores: { oval: 0.46, heart: 0.22, round: 0.12, diamond: 0.1, oblong: 0.06, square: 0.04 }, confidence: 'fair', overridden: false };

const defaultAbout: About = { styling: 'women', occupation: 'corporate', occasions: ['daily', 'work'], climate: 'moderate', budget: 'mid', wear: 'both' };

// What survives a reload: results derived from the photos, never the photos themselves.
type SelfieSummary = { face: FaceAnalysis; skin: SkinAnalysis };
type ColourChoice = { paletteId: string; tone: ReturnType<typeof combineUndertone> };

export default function App() {
  const keep = !DEMO; // the demo never writes to session storage
  const [step, setStep] = useSessionState<Step>('step', DEMO ? (location.hash === '#demo:body' ? 'body' : 'results') : 'welcome', keep);
  const [about, setAbout] = useSessionState<About>('about', defaultAbout, keep);
  const [selfie, setSelfie] = useState<SelfieResult | null>(null); // in memory only: holds the photo
  const [selfieSum, setSelfieSum] = useSessionState<SelfieSummary | null>('selfie', null, keep);
  const [quiz, setQuiz] = useSessionState<QuizAnswers>('quiz', emptyQuiz, keep);
  const [colourChoice, setColourChoice] = useSessionState<ColourChoice | null>('colour', null, keep);
  const [measures, setMeasures] = useSessionState<Measurements>('measures', { unit: 'in' }, keep);
  const [bodyPhoto, setBodyPhoto] = useState<{ body: PhotoBody | null; url: string } | null>(null); // photo: memory only
  const [bodyPhotoBody, setBodyPhotoBody] = useSessionState<PhotoBody | null>('bodyPhoto', null, keep);
  const [skipBody, setSkipBody] = useSessionState('skipBody', false, keep);
  const [faceOverride, setFaceOverride] = useSessionState<FaceShape | null>('faceOverride', null, keep);
  const [bodyOverride, setBodyOverride] = useSessionState<BodyShape | null>('bodyOverride', null, keep);
  const [bodyPick, setBodyPick] = useSessionState<BodyShape | null>('bodyPick', DEMO ? 'pear' : null, keep);

  const colour = useMemo(() => {
    const palette = colourChoice && PALETTES.find((p) => p.id === colourChoice.paletteId);
    return palette ? { palette, tone: colourChoice.tone } : null;
  }, [colourChoice]);

  // Start downloading the face models while the person fills in the "about" step.
  useEffect(() => {
    if (step === 'about') { loadFace(); loadSegmenter(); }
    if (step !== 'results') window.scrollTo({ top: 0 });
  }, [step]);

  const profile: Profile = useMemo(() => {
    const body = skipBody ? null : analyseBody(measures, bodyPhotoBody, about.styling, bodyPick);
    return {
      about,
      face: selfieSum ? {
        shape: faceOverride ?? selfieSum.face.top[0], detected: selfieSum.face.top, scores: selfieSum.face.scores,
        confidence: selfieSum.face.confidence, overridden: Boolean(faceOverride && faceOverride !== selfieSum.face.top[0]),
      } : DEMO ? { ...DEMO_FACE!, shape: faceOverride ?? 'oval', overridden: Boolean(faceOverride) } : null,
      colour: DEMO && !selfieSum ? { monk: 6, depth: 'medium', undertone: 'warm', contrast: 'high', certainty: 'fair', palette: paletteFor('medium', 'warm'), skinHex: '#a0785c' } : selfieSum && colour ? {
        monk: selfieSum.skin.monk.level, depth: selfieSum.skin.depth, undertone: colour.tone.undertone, contrast: selfieSum.skin.contrast,
        certainty: colour.tone.certainty, palette: colour.palette, skinHex: selfieSum.skin.hex,
      } : null,
      body: body ? {
        shape: bodyOverride ?? body.shape, detected: body.shape, source: body.source, confidence: body.confidence, height: body.height, legs: body.legs,
        overridden: Boolean(bodyOverride && bodyOverride !== body.shape),
      } : null,
    };
  }, [about, selfieSum, colour, measures, bodyPhotoBody, skipBody, faceOverride, bodyOverride, bodyPick]);

  const restart = () => {
    clearSession();
    setStep('welcome'); setSelfie(null); setSelfieSum(null); setQuiz(emptyQuiz); setColourChoice(null); setMeasures({ unit: 'in' });
    setBodyPhoto(null); setBodyPhotoBody(null); setSkipBody(false); setFaceOverride(null); setBodyOverride(null); setBodyPick(null);
  };

  const idx = ORDER.indexOf(step);
  return (
    <div className={`app ${step === 'results' ? 'wide' : ''}`}>
      <header className="topbar screen-only">
        <div className="brand"><span className="brand-dot" />roop</div>
        {step !== 'welcome' && step !== 'results' && (
          <div className="row">
            <button className="btn link small" onClick={() => setStep(ORDER[idx - 1])}>Back</button>
            <div className="progress" aria-label={`Step ${idx} of 4`}>{[1, 2, 3, 4].map((n) => <span key={n} className={n <= idx ? 'on' : ''} />)}</div>
          </div>
        )}
      </header>

      {step === 'welcome' && <Welcome onStart={() => setStep('about')} />}
      {step === 'about' && <AboutStep about={about} setAbout={setAbout} onNext={() => setStep('selfie')} />}
      {step === 'selfie' && (
        <SelfieStep result={selfie} earlier={!selfie && Boolean(selfieSum)}
          setResult={(r) => { setSelfie(r); setSelfieSum(r ? { face: r.face, skin: r.skin } : null); setFaceOverride(null); setColourChoice(null); }}
          onNext={() => setStep('colour')} face={faceOverride} onFace={setFaceOverride} />
      )}
      {step === 'colour' && selfieSum && (
        <ColourStep skin={selfieSum.skin} cropUrl={selfie?.cropUrl ?? ''} quiz={quiz} setQuiz={setQuiz}
          onDone={(palette, tone) => { setColourChoice({ paletteId: palette.id, tone }); setStep('body'); }} />
      )}
      {step === 'body' && (
        <BodyStep styling={about.styling} skin={selfieSum?.skin.hex ?? '#c99a72'} m={measures} setM={setMeasures} picked={bodyPick} setPicked={setBodyPick}
          photo={bodyPhoto ?? (bodyPhotoBody ? { body: bodyPhotoBody, url: '' } : null)}
          setPhoto={(p) => { setBodyPhoto(p); setBodyPhotoBody(p?.body ?? null); }}
          onNext={() => { setSkipBody(false); setBodyOverride(null); setStep('results'); }}
          onSkip={() => { setSkipBody(true); setStep('results'); }} />
      )}
      {step === 'results' && <Results profile={profile} onFace={setFaceOverride} onBody={setBodyOverride} onRestart={restart} />}
    </div>
  );
}
