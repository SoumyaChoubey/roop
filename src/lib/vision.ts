// On-device vision: MediaPipe models served from /public. Photos never leave the browser.
import {
  FaceLandmarker,
  FilesetResolver,
  ImageSegmenter,
  PoseLandmarker,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';

let filesetPromise: ReturnType<typeof FilesetResolver.forVisionTasks> | null = null;
// BASE_URL keeps these working when the site is hosted under a sub-path (e.g. GitHub Pages /roop/).
const ASSET = import.meta.env?.BASE_URL ?? "/";
const fileset = () => (filesetPromise ??= FilesetResolver.forVisionTasks(`${ASSET}mediapipe/wasm`));

let facePromise: Promise<FaceLandmarker> | null = null;
let segPromise: Promise<ImageSegmenter> | null = null;
let posePromise: Promise<PoseLandmarker> | null = null;

// CPU delegate: one image at a time is fast enough, and masks come back as plain arrays.
const base = (path: string) => ({ modelAssetPath: path, delegate: 'CPU' as const });

export const loadFace = () =>
  (facePromise ??= fileset().then((fs) =>
    FaceLandmarker.createFromOptions(fs, {
      baseOptions: base(`${ASSET}models/face_landmarker.task`),
      runningMode: 'IMAGE',
      numFaces: 2,
    }),
  ));

export const loadSegmenter = () =>
  (segPromise ??= fileset().then((fs) =>
    ImageSegmenter.createFromOptions(fs, {
      baseOptions: base(`${ASSET}models/selfie_multiclass.tflite`),
      runningMode: 'IMAGE',
      outputCategoryMask: true,
      outputConfidenceMasks: false,
    }),
  ));

export const loadPose = () =>
  (posePromise ??= fileset().then((fs) =>
    PoseLandmarker.createFromOptions(fs, {
      baseOptions: base(`${ASSET}models/pose_landmarker_full.task`),
      runningMode: 'IMAGE',
      numPoses: 1,
      outputSegmentationMasks: true,
    }),
  ));

/** Selfie multiclass segmenter classes. */
export const SEG = { background: 0, hair: 1, bodySkin: 2, faceSkin: 3, clothes: 4, other: 5 } as const;

export type Mask = { data: Uint8Array | Float32Array; width: number; height: number };

/** Load a File into a canvas no larger than maxSide, honouring EXIF orientation. */
export async function fileToCanvas(file: File, maxSide = 1280): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d', { willReadFrequently: true })!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

export const pixels = (c: HTMLCanvasElement) =>
  c.getContext('2d', { willReadFrequently: true })!.getImageData(0, 0, c.width, c.height);

export async function detectFace(canvas: HTMLCanvasElement) {
  const fl = await loadFace();
  const res = fl.detect(canvas);
  return { faces: res.faceLandmarks as NormalizedLandmark[][] };
}

export async function segment(canvas: HTMLCanvasElement): Promise<Mask | null> {
  const seg = await loadSegmenter();
  const res = seg.segment(canvas);
  const m = res.categoryMask;
  if (!m) return null;
  const out = { data: new Uint8Array(m.getAsUint8Array()), width: m.width, height: m.height };
  res.close();
  return out;
}

export async function detectPose(canvas: HTMLCanvasElement) {
  const pl = await loadPose();
  const res = pl.detect(canvas);
  const m = res.segmentationMasks?.[0];
  const mask: Mask | null = m
    ? { data: new Float32Array(m.getAsFloat32Array()), width: m.width, height: m.height }
    : null;
  const landmarks = res.landmarks?.[0] ?? null;
  res.close();
  return { landmarks, mask };
}

/** Look up a mask value at canvas pixel (x, y), whatever the mask resolution. */
export function maskAt(mask: Mask, x: number, y: number, canvasW: number, canvasH: number) {
  const mx = Math.min(mask.width - 1, Math.max(0, Math.floor((x / canvasW) * mask.width)));
  const my = Math.min(mask.height - 1, Math.max(0, Math.floor((y / canvasH) * mask.height)));
  return mask.data[my * mask.width + mx];
}
