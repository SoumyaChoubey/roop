import { useState } from 'react';

export function Welcome({ onStart }: { onStart: () => void }) {
  const [adult, setAdult] = useState(false);
  const [consent, setConsent] = useState(false);
  return (
    <div className="stack-lg">
      <div className="hero-art" aria-hidden />
      <div>
        <h1>See what suits you.</h1>
        <p className="lede">
          Two photos and a few questions. Roop reads your face shape, colouring and body shape, then tells you what to look for in
          kurtas, sarees, blouses, jeans, glasses, earrings and more.
        </p>
      </div>
      <div className="card flat stack">
        <div className="row"><span className="badge">1</span><b>Selfie</b><span className="muted small">face shape and colouring</span></div>
        <div className="row"><span className="badge">2</span><b>Body</b><span className="muted small">measurements and an optional photo</span></div>
        <div className="row"><span className="badge">3</span><b>Your guide</b><span className="muted small">colours, cuts and what to search for</span></div>
      </div>
      <div className="ok small">
        <b>Your photos stay on your phone.</b> They're analysed inside your browser and never uploaded or saved. Your results (like
        "oval face, deep warm colouring") are kept on this device for 24 hours so you can come back to them. "Start over" clears them.
      </div>
      <div className="stack">
        <label className="check"><input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} /><span>I'm 18 or older.</span></label>
        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>I agree to my photos being analysed on this device to create my style guide. Photos are never stored; my results stay on this device for 24 hours.</span>
        </label>
      </div>
      <div className="footer-cta"><div><button className="btn block" disabled={!adult || !consent} onClick={onStart}>Start</button></div></div>
    </div>
  );
}
