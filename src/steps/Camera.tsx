// In-page camera. Taking the photo inside the page (instead of handing off to the phone's camera app)
// stops phones from killing and reloading the page while the camera is open.
import { useEffect, useRef, useState } from 'react';

type Props = {
  facing: 'user' | 'environment';
  guide: 'face' | 'body';
  onCapture: (file: File) => void;
  onCancel: () => void;
  onUnavailable: (reason: string) => void; // fall back to the camera app / gallery
};

export const cameraSupported = () => typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && window.isSecureContext;

export function CameraCapture({ facing: initialFacing, guide, onCapture, onCancel, onUnavailable }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facing, setFacing] = useState(initialFacing);
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const unavailable = useRef(onUnavailable);
  unavailable.current = onUnavailable;

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false })
      .then(async (stream) => {
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return; }
        streamRef.current = stream;
        const v = videoRef.current!;
        v.srcObject = stream;
        await v.play().catch(() => {});
        setReady(true);
      })
      .catch((e: Error) => {
        if (!cancelled) unavailable.current(e.name === 'NotAllowedError' ? 'Camera permission was blocked.' : 'The camera isn\'t available in this browser.');
      });
    return () => { cancelled = true; streamRef.current?.getTracks().forEach((t) => t.stop()); streamRef.current = null; };
  }, [facing]);

  // Lock page scroll while the camera is open.
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  const snap = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0); // saved un-mirrored, like the camera app
    c.toBlob((b) => { if (b) onCapture(new File([b], 'camera.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', 0.92);
  };

  const timer = (secs: number) => {
    setCount(secs);
    let n = secs;
    const id = window.setInterval(() => {
      n -= 1;
      if (n <= 0) { window.clearInterval(id); setCount(null); snap(); } else setCount(n);
    }, 1000);
  };

  return (
    <div className="camera" role="dialog" aria-label="Camera">
      <video ref={videoRef} playsInline muted autoPlay className={facing === 'user' ? 'mirror' : ''} />
      <svg className="camera-guide" viewBox="0 0 100 160" preserveAspectRatio="xMidYMid meet" aria-hidden>
        {guide === 'face'
          ? <ellipse cx={50} cy={70} rx={24} ry={32} />
          : <path d="M 50 14 a 7 7 0 1 1 0.01 0 M 50 22 L 50 22 M 38 30 Q 50 24 62 30 L 66 70 L 62 96 L 58 150 M 38 30 L 34 70 L 38 96 L 42 150" />}
      </svg>
      <div className="camera-tip">
        {guide === 'face' ? 'Face inside the oval · daylight · white paper beside your face' : 'Whole body in the frame · arms slightly out · plain wall'}
      </div>
      {count !== null && <div className="camera-count">{count}</div>}
      <div className="camera-bar">
        <button className="btn ghost small cam-btn" onClick={onCancel}>Cancel</button>
        <button className="shutter" disabled={!ready || count !== null} onClick={snap} aria-label="Take photo" />
        <div className="stack" style={{ gap: 6 }}>
          <button className="btn ghost small cam-btn" disabled={!ready || count !== null} onClick={() => timer(guide === 'face' ? 3 : 10)}>{guide === 'face' ? '3s' : '10s'} timer</button>
          <button className="btn ghost small cam-btn" onClick={() => setFacing(facing === 'user' ? 'environment' : 'user')}>Flip</button>
        </div>
      </div>
    </div>
  );
}
