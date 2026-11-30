#!/bin/sh
# Downloads the on-device MediaPipe models and copies the WASM runtime into public/ (≈60 MB, not kept in git).
set -e
cd "$(dirname "$0")/.."
mkdir -p public/models public/mediapipe
cp -r node_modules/@mediapipe/tasks-vision/wasm public/mediapipe/
B=https://storage.googleapis.com/mediapipe-models
[ -f public/models/face_landmarker.task ] || curl -sSfL -o public/models/face_landmarker.task $B/face_landmarker/face_landmarker/float16/1/face_landmarker.task
[ -f public/models/selfie_multiclass.tflite ] || curl -sSfL -o public/models/selfie_multiclass.tflite $B/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite
[ -f public/models/pose_landmarker_full.task ] || curl -sSfL -o public/models/pose_landmarker_full.task $B/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task
echo "Models ready in public/models"
