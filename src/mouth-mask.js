import { LIPS_INNER } from './landmarks.js';

export function paintMouthMask(canvas, points, { inset = 0.91, feather = 1.4 } = {}) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (!points || points.length < 2 * 468) return false;

  const center = polygonCentroid(points, LIPS_INNER);
  ctx.save();
  ctx.filter = `blur(${Math.max(0, feather)}px)`;
  // Red channel stores the conservative automatic mouth bound; green is
  // reserved for areas the visitor explicitly adds with the selection brush.
  ctx.fillStyle = '#ff0000';
  ctx.beginPath();
  LIPS_INNER.forEach((index, position) => {
    const x = points[index * 2];
    const y = points[index * 2 + 1];
    const px = (center.x + (x - center.x) * inset) * canvas.width;
    const py = (center.y + (y - center.y) * inset) * canvas.height;
    if (position === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  return true;
}

export function polygonCentroid(points, contour = LIPS_INNER) {
  let x = 0;
  let y = 0;
  for (const index of contour) {
    x += points[index * 2];
    y += points[index * 2 + 1];
  }
  return { x: x / contour.length, y: y / contour.length };
}

export function drawSelectionOverlay(sourceCanvas, maskCanvas, manualMaskCanvas, eraseMaskCanvas, overlayCanvas) {
  const width = sourceCanvas.width;
  const height = sourceCanvas.height;
  if (overlayCanvas.width !== width || overlayCanvas.height !== height) {
    overlayCanvas.width = width;
    overlayCanvas.height = height;
  }
  const source = sourceCanvas.getContext('2d').getImageData(0, 0, width, height).data;
  const mouth = maskCanvas.getContext('2d').getImageData(0, 0, width, height).data;
  const manual = manualMaskCanvas.getContext('2d').getImageData(0, 0, width, height).data;
  const erased = eraseMaskCanvas.getContext('2d').getImageData(0, 0, width, height).data;
  const ctx = overlayCanvas.getContext('2d');
  const output = ctx.createImageData(width, height);
  for (let i = 0; i < source.length; i += 4) {
    const r = source[i]; const g = source[i + 1]; const b = source[i + 2];
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const mouthBound = mouth[i] > 180;
    const visible = erased[i + 2] < 80;
    const autoSelected = mouthBound && visible && luminance > 0.59 && chroma < 0.18;
    const assisted = mouthBound && visible && manual[i + 1] > 80 && luminance > 0.36 && chroma < 0.42;
    if (assisted || autoSelected) {
      output.data[i] = assisted ? 21 : 24;
      output.data[i + 1] = assisted ? 121 : 165;
      output.data[i + 2] = assisted ? 108 : 111;
      output.data[i + 3] = 118;
    }
  }
  ctx.putImageData(output, 0, 0);
}
