import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import { NUM_LANDMARKS } from './landmarks.js';
import { OneEuroArray } from './one-euro.js';

const base = import.meta.env.BASE_URL;
const modelUrl = new URL(`${base}models/face_landmarker.task`, window.location.href).href;
const wasmUrl = new URL(`${base}vendor/mediapipe/wasm/`, window.location.href).href;

export class FaceMesh {
  constructor() {
    this.landmarker = null;
    this.status = 'idle';
    this.error = null;
    this.points = null;
    this.lastTimestamp = -1;
    this.filter = new OneEuroArray(NUM_LANDMARKS * 2);
  }

  async load(onProgress = () => {}) {
    if (this.status === 'loading' || this.status === 'ready') return this.status;
    this.status = 'loading';
    onProgress('Loading on-device face model…');
    try {
      const files = await FilesetResolver.forVisionTasks(wasmUrl);
      const common = {
        baseOptions: { modelAssetPath: modelUrl, delegate: 'GPU' },
        numFaces: 1,
        minFaceDetectionConfidence: 0.45,
        minFacePresenceConfidence: 0.45,
        minTrackingConfidence: 0.45,
        outputFaceBlendshapes: false,
        outputFacialTransformationMatrixes: false,
      };
      try {
        this.landmarker = await FaceLandmarker.createFromOptions(files, { ...common, runningMode: 'VIDEO' });
      } catch (gpuError) {
        this.error = gpuError;
        this.landmarker = await FaceLandmarker.createFromOptions(files, {
          ...common,
          baseOptions: { modelAssetPath: modelUrl, delegate: 'CPU' },
          runningMode: 'VIDEO',
        });
      }
      this.status = 'ready';
      onProgress('Ready');
    } catch (error) {
      this.status = 'failed';
      this.error = error;
      onProgress('Face model unavailable');
    }
    return this.status;
  }

  async detectStill(image) {
    this.clearDetection();
    if (!this.landmarker) return null;
    try {
      await this.landmarker.setOptions({ runningMode: 'IMAGE' });
      const result = this.landmarker.detect(image);
    this.filter.reset();
    this.points = normalize(result?.faceLandmarks?.[0]);
    } catch (error) {
      this.error = error;
      this.points = null;
    } finally {
      await this.landmarker.setOptions({ runningMode: 'VIDEO' }).catch(() => {});
    }
    return this.points;
  }

  detectVideo(video, nowMs) {
    this.points = null;
    if (!this.landmarker) return null;
    const timestamp = Math.max(Math.round(nowMs), this.lastTimestamp + 1);
    this.lastTimestamp = timestamp;
    try {
      const result = this.landmarker.detectForVideo(video, timestamp);
      const raw = normalize(result?.faceLandmarks?.[0]);
      this.points = raw ? new Float32Array(this.filter.filter(raw, timestamp / 1000)) : null;
    } catch (error) {
      this.error = error;
      this.points = null;
    }
    return this.points;
  }

  close() {
    try { this.landmarker?.close(); } catch { /* already closed */ }
    this.landmarker = null;
    this.status = 'idle';
  }

  clearDetection() {
    this.points = null;
    this.filter.reset();
  }
}

function normalize(face, instant) {
  if (!face || face.length < NUM_LANDMARKS) return null;
  const raw = new Float32Array(NUM_LANDMARKS * 2);
  for (let i = 0; i < NUM_LANDMARKS; i++) {
    raw[i * 2] = face[i].x;
    raw[i * 2 + 1] = face[i].y;
  }
  if (instant) return raw;
  return raw;
}
