import { useEffect, useMemo, useState } from 'react';
import { analyseBody, type BodyShape, type Measurements, type PhotoBody } from './lib/body';
import type { FaceShape } from './lib/face';
import { paletteFor, type Palette } from './lib/palettes';
import type { Profile, About } from './lib/recommend';
import { combineUndertone, emptyQuiz, type QuizAnswers } from './lib/skin';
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

export default function App() {
  const [step, setStep] = useState<Step>(DEMO ? (location.hash === '#demo:body' ? 'body' : 'results') : 'welcome');
  const [about, setAbout] = useState<About>(defaultAbout);
  const [selfie, setSelfie] = useState<SelfieResult | null>(null);
  const [quiz, setQuiz] = useState<QuizAnswers>(emptyQuiz);
  const [colour, setColour] = useState<{ palette: Palette; tone: ReturnType<typeof combineUndertone> } | null>(null);
  const [measures, setMeasures] = useState<Measurements>({ unit: 'in' });
  const [bodyPhoto, setBodyPhoto] = useState<{ body: PhotoBody | null; url: string } | null>(null);
  const [skipBody, setSkipBody] = useState(false);
  const [faceOverride, setFaceOverride] = useState<FaceShape | null>(null);
  const [bodyOverride, setBodyOverride] = useState<BodyShape | null>(null);
  const [bodyPick, setBodyPick] = useState<BodyShape | null>(DEMO ? 'pear' : null);

  // Start downloading the face models while the person fills in the "about" step.
  useEffect(() => {
    if (step === 'about') { loadFace(); loadSegmenter(); }
    window.scrollTo({ top: 0 });
  }, [step]);

  const profile: Profile = useMemo(() => {
    const body = skipBody ? null : analyseBody(measures, bodyPhoto?.body ?? null, about.styling, bodyPick);
    return {
      about,
      face: selfie ? {
        shape: faceOverride ?? selfie.face.top[0], detected: selfie.face.top, scores: selfie.face.scores,
        confidence: selfie.face.confidence, overridden: Boolean(faceOverride && faceOverride !== selfie.face.top[0]),
      } : DEMO ? { ...DEMO_FACE!, shape: faceOverride ?? 'oval', overridden: Boolean(faceOverride) } : null,
      colour: DEMO && !selfie ? { monk: 6, depth: 'medium', undertone: 'warm', contrast: 'high', certainty: 'fair', palette: paletteFor('medium', 'warm'), skinHex: '#a0785c' } : selfie && colour ? {
        monk: selfie.skin.monk.level, depth: selfie.skin.depth, undertone: colour.tone.undertone, contrast: selfie.skin.contrast,
        certainty: colour.tone.certainty, palette: colour.palette, skinHex: selfie.skin.hex,
      } : null,
      body: body ? {
        shape: bodyOverride ?? body.shape, detected: body.shape, source: body.source, confidence: body.confidence, height: body.height, legs: body.legs,
        overridden: Boolean(bodyOverride && bodyOverride !== body.shape),
      } : null,
    };
  }, [about, selfie, colour, measures, bodyPhoto, skipBody, faceOverride, bodyOverride, bodyPick]);

  const restart = () => {
    setStep('welcome'); setSelfie(null); setQuiz(emptyQuiz); setColour(null); setMeasures({ unit: 'in' });
    setBodyPhoto(null); setSkipBody(false); setFaceOverride(null); setBodyOverride(null); setBodyPick(null);
  };

  const idx = ORDER.indexOf(step);
  return (
    <div className={`app ${step === 'results' ? 'wide' : ''}`}>
      <header className="topbar">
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
      {step === 'selfie' && <SelfieStep result={selfie} setResult={(r) => { setSelfie(r); setFaceOverride(null); setColour(null); }} onNext={() => setStep('colour')} face={faceOverride} onFace={setFaceOverride} />}
      {step === 'colour' && selfie && (
        <ColourStep skin={selfie.skin} cropUrl={selfie.cropUrl} quiz={quiz} setQuiz={setQuiz}
          onDone={(palette, tone) => { setColour({ palette, tone }); setStep('body'); }} />
      )}
      {step === 'body' && (
        <BodyStep styling={about.styling} skin={selfie?.skin.hex ?? '#c99a72'} m={measures} setM={setMeasures} picked={bodyPick} setPicked={setBodyPick} photo={bodyPhoto} setPhoto={setBodyPhoto}
          onNext={() => { setSkipBody(false); setBodyOverride(null); setStep('results'); }}
          onSkip={() => { setSkipBody(true); setStep('results'); }} />
      )}
      {step === 'results' && <Results profile={profile} onFace={setFaceOverride} onBody={setBodyOverride} onRestart={restart} />}
    </div>
  );
}
