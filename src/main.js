import './style.css';
import { FaceMesh } from './face-mesh.js';
import { drawSelectionOverlay, paintMouthMask } from './mouth-mask.js';
import { TeethRenderer } from './teeth-shader.js';
import { makeEmbedCode, readPracticeConfig } from './practice-config.js';

const $ = (id) => document.getElementById(id);
const stage = $('stage');
const beforeCanvas = $('before-canvas');
const afterCanvas = $('after-canvas');
const before = beforeCanvas.getContext('2d', { alpha: false });
const maskCanvas = document.createElement('canvas');
const manualMaskCanvas = document.createElement('canvas');
const eraseMaskCanvas = document.createElement('canvas');
const maskOverlay = $('mask-overlay');
const video = $('camera-source');
const face = new FaceMesh();
const renderer = new TeethRenderer(afterCanvas);
let activeStream = null;
let sourceObjectUrl = null;
let sourceKind = 'none';
let animationId = 0;
let strength = Number($('strength-range').value) / 100;
let modelPromise = null;
let brushMode = 'add';
let brushPointer = null;

function setStatus(text, state = 'idle') {
  const status = $('status');
  status.dataset.state = state;
  $('status-text').textContent = ` ${text}`;
}

function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 3600);
}

function ensureModel() {
  if (!modelPromise) modelPromise = face.load((message) => setStatus(message, 'loading'));
  return modelPromise;
}

function fitSize(width, height) {
  const scale = Math.min(1, 1600 / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function drawSource(source, width, height) {
  const size = fitSize(width, height);
  for (const canvas of [beforeCanvas, afterCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas]) {
    canvas.width = size.width;
    canvas.height = size.height;
  }
  manualMaskCanvas.getContext('2d').clearRect(0, 0, size.width, size.height);
  eraseMaskCanvas.getContext('2d').clearRect(0, 0, size.width, size.height);
  maskOverlay.width = size.width;
  maskOverlay.height = size.height;
  renderer.resize(size.width, size.height);
  before.clearRect(0, 0, size.width, size.height);
  before.drawImage(source, 0, 0, size.width, size.height);
  stage.classList.add('has-source');
  $('empty-state').hidden = true;
  $('compare-range').disabled = false;
  $('clear-btn').disabled = false;
  $('compare-control').hidden = false;
  $('stage-actions').hidden = false;
  $('selection-tools').hidden = true;
  $('brush-panel').hidden = true;
  stage.classList.remove('is-editing');
  face.clearDetection();
  renderEffect(null, true);
  return size;
}

function renderEffect(points, rebuildMask = true) {
  if (rebuildMask) {
    paintMouthMask(maskCanvas, points);
    if (!points) {
      manualMaskCanvas.getContext('2d').clearRect(0, 0, manualMaskCanvas.width, manualMaskCanvas.height);
      eraseMaskCanvas.getContext('2d').clearRect(0, 0, eraseMaskCanvas.width, eraseMaskCanvas.height);
    }
    $('selection-tools').hidden = !points;
  }
  if (stage.classList.contains('is-editing')) drawSelectionOverlay(beforeCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, maskOverlay);
  renderer.render(beforeCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, strength);
}

function setSourceMode(mode) {
  sourceKind = mode;
  stage.dataset.mode = mode;
  stage.classList.toggle('is-mirrored', mode === 'camera');
  $('stop-camera-btn').hidden = mode !== 'camera';
  $('camera-stage-btn').hidden = mode === 'camera';
}

async function startCamera() {
  clearPreview();
  if (!navigator.mediaDevices?.getUserMedia) {
    toast('Camera access is unavailable in this browser. Choose a photo instead.');
    return;
  }
  try {
    setStatus('Requesting camera…', 'loading');
    await ensureModel();
    if (face.status !== 'ready') throw face.error || new Error('The on-device face model could not load.');
    activeStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
    });
    video.srcObject = activeStream;
    await video.play();
    setSourceMode('camera');
    drawSource(video, video.videoWidth || 640, video.videoHeight || 480);
    $('compare-range').value = '50';
    updateSplit();
    setStatus('Camera preview', 'active');
    tick();
  } catch (error) {
    stopCamera(false);
    setStatus('Ready', 'idle');
    toast(error?.name === 'NotAllowedError' ? 'Camera permission was not granted.' : (error.message || 'Could not start the camera.'));
  }
}

function tick() {
  if (!activeStream || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    animationId = requestAnimationFrame(tick);
    return;
  }
  const width = video.videoWidth;
  const height = video.videoHeight;
  if (width && height && (beforeCanvas.width !== fitSize(width, height).width || beforeCanvas.height !== fitSize(width, height).height)) {
    drawSource(video, width, height);
  }
  before.drawImage(video, 0, 0, beforeCanvas.width, beforeCanvas.height);
  const points = face.detectVideo(video, performance.now());
  renderEffect(points);
  if (points) setStatus('Smile detected', 'active');
  else setStatus('Position your smile in view', 'active');
  animationId = requestAnimationFrame(tick);
}

function stopCamera(clear = true) {
  cancelAnimationFrame(animationId);
  animationId = 0;
  if (activeStream) activeStream.getTracks().forEach((track) => track.stop());
  activeStream = null;
  video.srcObject = null;
  if (sourceKind === 'camera') {
    setSourceMode(clear ? 'none' : 'none');
    if (clear) clearPreview();
  }
}

async function handlePhoto(file) {
  if (!file) return;
  clearPreview();
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    toast('Choose a JPG, PNG, or WebP image.');
    return;
  }
  if (file.size > 15 * 1024 * 1024) {
    toast('Choose an image smaller than 15 MB.');
    return;
  }
  setStatus('Loading photo…', 'loading');
  try {
    await ensureModel();
    if (face.status !== 'ready') throw face.error || new Error('The on-device face model could not load.');
    if (sourceObjectUrl) URL.revokeObjectURL(sourceObjectUrl);
    sourceObjectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.decoding = 'async';
    image.src = sourceObjectUrl;
    await image.decode();
    const size = drawSource(image, image.naturalWidth, image.naturalHeight);
    setSourceMode('photo');
    const points = await face.detectStill(image);
    if (!points) {
      face.clearDetection();
      paintMouthMask(maskCanvas, null);
      manualMaskCanvas.getContext('2d').clearRect(0, 0, manualMaskCanvas.width, manualMaskCanvas.height);
      eraseMaskCanvas.getContext('2d').clearRect(0, 0, eraseMaskCanvas.width, eraseMaskCanvas.height);
      setStatus('No face detected', 'error');
      $('selection-tools').hidden = true;
      toast('No face was found. Retake a clear, front-facing photo with your smile visible.');
    } else {
      setStatus('Smile detected', 'active');
    }
    renderEffect(points);
    $('compare-range').value = '50';
    updateSplit();
  } catch (error) {
    face.clearDetection();
    paintMouthMask(maskCanvas, null);
    manualMaskCanvas.getContext('2d').clearRect(0, 0, manualMaskCanvas.width, manualMaskCanvas.height);
    eraseMaskCanvas.getContext('2d').clearRect(0, 0, eraseMaskCanvas.width, eraseMaskCanvas.height);
    $('selection-tools').hidden = true;
    setStatus('Could not open photo', 'error');
    toast(error.message || 'Could not open this photo.');
  }
}

async function loadSamplePhoto() {
  try {
    const response = await fetch('./samples/smile-demo.jpg');
    if (!response.ok) throw new Error('The licensed sample image could not be loaded.');
    const blob = await response.blob();
    await handlePhoto(new File([blob], 'smile-preview-cc0-sample.jpg', { type: 'image/jpeg' }));
  } catch (error) {
    toast(error.message || 'The sample image could not be loaded.');
  }
}

function clearPreview() {
  stopCamera(false);
  if (sourceObjectUrl) URL.revokeObjectURL(sourceObjectUrl);
  sourceObjectUrl = null;
  face.clearDetection();
  sourceKind = 'none';
  setSourceMode('none');
  stage.classList.remove('has-source', 'is-mirrored');
  stage.dataset.mode = 'empty';
  $('empty-state').hidden = false;
  $('compare-range').disabled = true;
  $('clear-btn').disabled = true;
  $('compare-control').hidden = true;
  $('stage-actions').hidden = true;
  $('selection-tools').hidden = true;
  $('brush-panel').hidden = true;
  stage.classList.remove('is-editing');
  $('photo-input').value = '';
  before.clearRect(0, 0, beforeCanvas.width, beforeCanvas.height);
  maskCanvas.getContext('2d').clearRect(0, 0, maskCanvas.width, maskCanvas.height);
  manualMaskCanvas.getContext('2d').clearRect(0, 0, manualMaskCanvas.width, manualMaskCanvas.height);
  eraseMaskCanvas.getContext('2d').clearRect(0, 0, eraseMaskCanvas.width, eraseMaskCanvas.height);
  maskOverlay.getContext('2d').clearRect(0, 0, maskOverlay.width, maskOverlay.height);
  afterCanvas.width = 1;
  afterCanvas.height = 1;
  setStatus('Ready', 'idle');
}

function updateSplit() {
  const value = Number($('compare-range').value);
  stage.style.setProperty('--split', `${value}%`);
  $('compare-line').style.left = `${value}%`;
}

function configureBrand() {
  const config = readPracticeConfig(location.search);
  const name = config.name || 'Smile Preview';
  $('brand-name').textContent = name;
  document.title = config.name ? `${name} | Smile Preview` : 'Smile Preview';
  if (config.accent) {
    document.documentElement.style.setProperty('--accent', config.accent);
    document.documentElement.style.setProperty('--accent-dark', config.accent);
  }
  if (config.logo) {
    const logo = $('practice-logo');
    logo.src = config.logo;
    logo.alt = `${name} logo`;
    logo.hidden = false;
    $('tooth-mark').hidden = true;
  }
  if (config.booking) {
    $('booking-link').href = config.booking;
    $('booking-link').hidden = false;
  }
}

function showEmbedDialog() {
  const embedUrl = new URL('./', location.href);
  embedUrl.search = location.search;
  const config = readPracticeConfig(location.search);
  $('embed-code').textContent = makeEmbedCode(embedUrl.href, config.name || 'Smile Preview');
  $('embed-dialog').showModal();
}

$('camera-btn').addEventListener('click', startCamera);
$('camera-stage-btn').addEventListener('click', startCamera);
$('upload-btn').addEventListener('click', () => $('photo-input').click());
$('upload-stage-btn').addEventListener('click', () => $('photo-input').click());
$('photo-input').addEventListener('change', (event) => handlePhoto(event.target.files?.[0]));
document.querySelectorAll('[data-load-sample]').forEach((button) => button.addEventListener('click', loadSamplePhoto));
$('clear-btn').addEventListener('click', clearPreview);
$('stop-camera-btn').addEventListener('click', () => stopCamera(true));
$('compare-range').addEventListener('input', updateSplit);
$('strength-range').addEventListener('input', () => {
  strength = Number($('strength-range').value) / 100;
  $('strength-value').value = `${Math.round(strength * 100)}%`;
  if (beforeCanvas.width) renderEffect(face.points, false);
});
$('refine-mask-btn').addEventListener('click', () => {
  if (sourceKind === 'camera') {
    cancelAnimationFrame(animationId);
    animationId = 0;
    if (activeStream) activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
    video.srcObject = null;
    sourceKind = 'photo';
    stage.dataset.mode = 'photo';
    $('stop-camera-btn').hidden = true;
    $('camera-stage-btn').hidden = false;
    setStatus('Camera frame paused for selection', 'active');
  }
  stage.classList.add('is-editing');
  $('brush-panel').hidden = false;
  $('refine-mask-btn').hidden = true;
  drawSelectionOverlay(beforeCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, maskOverlay);
});
$('finish-mask-btn').addEventListener('click', () => {
  stage.classList.remove('is-editing');
  $('brush-panel').hidden = true;
  $('refine-mask-btn').hidden = false;
  renderer.render(beforeCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, strength);
});
$('brush-add-btn').addEventListener('click', () => setBrushMode('add'));
$('brush-erase-btn').addEventListener('click', () => setBrushMode('erase'));
$('mask-overlay').addEventListener('pointerdown', (event) => {
  if (!stage.classList.contains('is-editing')) return;
  const point = maskPosition(event);
  if (!point) return;
  brushPointer = point;
  maskOverlay.setPointerCapture(event.pointerId);
  paintBrush(point, point);
});
$('mask-overlay').addEventListener('pointermove', (event) => {
  if (!brushPointer || !stage.classList.contains('is-editing')) return;
  const point = maskPosition(event);
  if (!point) return;
  paintBrush(brushPointer, point);
  brushPointer = point;
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  $('mask-overlay').addEventListener(type, () => { brushPointer = null; });
}
$('embed-btn').addEventListener('click', showEmbedDialog);
$('copy-embed-btn').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('embed-code').textContent);
    toast('Embed code copied.');
  } catch { toast('Select and copy the embed code.'); }
});
window.addEventListener('pagehide', () => {
  stopCamera(false);
  if (sourceObjectUrl) URL.revokeObjectURL(sourceObjectUrl);
});

configureBrand();
updateSplit();
$('compare-control').hidden = true;
$('stage-actions').hidden = true;
if (new URLSearchParams(location.search).get('sample') === '1') void loadSamplePhoto();

function setBrushMode(mode) {
  brushMode = mode;
  for (const [button, buttonMode] of [[$('brush-add-btn'), 'add'], [$('brush-erase-btn'), 'erase']]) {
    const selected = buttonMode === mode;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  }
}

function maskPosition(event) {
  const rect = maskOverlay.getBoundingClientRect();
  const scale = Math.min(rect.width / maskCanvas.width, rect.height / maskCanvas.height);
  const drawWidth = maskCanvas.width * scale;
  const drawHeight = maskCanvas.height * scale;
  const offsetX = (rect.width - drawWidth) / 2;
  const offsetY = (rect.height - drawHeight) / 2;
  let x = (event.clientX - rect.left - offsetX) / scale;
  const y = (event.clientY - rect.top - offsetY) / scale;
  if (stage.classList.contains('is-mirrored')) x = maskCanvas.width - x;
  if (x < 0 || x > maskCanvas.width || y < 0 || y > maskCanvas.height) return null;
  return { x, y, scale };
}

function paintBrush(from, to) {
  const targetCanvas = brushMode === 'erase' ? eraseMaskCanvas : manualMaskCanvas;
  const ctx = targetCanvas.getContext('2d');
  const brush = Number($('brush-size').value) / from.scale;
  const half = brush / 2;
  const left = Math.min(from.x, to.x) - half;
  const top = Math.min(from.y, to.y) - half;
  const width = Math.abs(to.x - from.x) + brush;
  const height = Math.abs(to.y - from.y) + brush;
  if (brushMode === 'add') eraseMaskCanvas.getContext('2d').clearRect(left, top, width, height);
  else manualMaskCanvas.getContext('2d').clearRect(left, top, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = brushMode === 'add' ? '#00ff00' : '#0000ff';
  ctx.lineWidth = brush;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (Math.hypot(to.x - from.x, to.y - from.y) < 0.5) {
    ctx.fillStyle = brushMode === 'add' ? '#00ff00' : '#0000ff';
    ctx.beginPath();
    ctx.arc(from.x, from.y, brush / 2, 0, 2 * Math.PI);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }
  ctx.restore();
  drawSelectionOverlay(beforeCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, maskOverlay);
  renderer.render(beforeCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, strength);
}
