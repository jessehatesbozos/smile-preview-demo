import './style.css';
import './configure.css';
import { buildPracticeUrl, makeEmbedCode, safeBookingUrl } from './practice-config.js';

const $ = (id) => document.getElementById(id);
const form = $('practice-form');
const nameInput = $('practice-name');
const accentInput = $('practice-accent');
const hexInput = $('accent-hex');
const logoInput = $('practice-logo');
const bookingInput = $('booking-destination');
const message = $('form-message');
let compactLogo = '';
let previewLogoUrl = '';

function updateBrandPreview() {
  $('name-preview').textContent = nameInput.value.trim().slice(0, 48) || 'Your practice';
  document.documentElement.style.setProperty('--accent', accentInput.value);
  document.documentElement.style.setProperty('--accent-dark', accentInput.value);
  if (previewLogoUrl) {
    $('logo-preview').src = previewLogoUrl;
    $('logo-preview').hidden = false;
    $('logo-placeholder').hidden = true;
  }
}

function hideGeneratedOutput() {
  $('generated-output').hidden = true;
}

nameInput.addEventListener('input', updateBrandPreview);
for (const input of [nameInput, accentInput, hexInput, bookingInput]) input.addEventListener('input', hideGeneratedOutput);
logoInput.addEventListener('change', hideGeneratedOutput);
accentInput.addEventListener('input', () => { hexInput.value = accentInput.value; updateBrandPreview(); });
hexInput.addEventListener('input', () => {
  if (/^#[\da-f]{6}$/i.test(hexInput.value)) {
    accentInput.value = hexInput.value;
    updateBrandPreview();
  }
});

logoInput.addEventListener('change', async () => {
  compactLogo = '';
  const file = logoInput.files?.[0];
  if (previewLogoUrl) URL.revokeObjectURL(previewLogoUrl);
  previewLogoUrl = '';
  $('logo-preview').hidden = true;
  $('logo-placeholder').hidden = false;
  message.textContent = '';
  if (!file) return updateBrandPreview();
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    message.textContent = 'Choose a PNG, JPG or WebP practice logo smaller than 5 MB.';
    logoInput.value = '';
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 240 / bitmap.width, 100 / bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    compactLogo = canvas.toDataURL('image/webp', 0.76);
    if (compactLogo.length > 18_000) throw new Error('This logo is too detailed to fit in a share link. Choose a simpler, smaller logo.');
    previewLogoUrl = URL.createObjectURL(file);
    message.textContent = 'Practice logo ready. It will be included in the generated URL.';
    updateBrandPreview();
  } catch (error) {
    compactLogo = '';
    message.textContent = error.message || 'This logo could not be prepared in the browser.';
    logoInput.value = '';
    updateBrandPreview();
  }
});

async function copyText(element, text) {
  try {
    await navigator.clipboard.writeText(text);
    message.textContent = 'Copied to clipboard.';
  } catch {
    element.focus();
    element.select();
    message.textContent = 'Text selected. Copy it with your usual keyboard shortcut.';
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  message.textContent = '';
  const rawBooking = bookingInput.value.trim();
  const booking = safeBookingUrl(rawBooking);
  if (rawBooking && !booking) {
    message.textContent = 'Enter a valid HTTPS booking URL without embedded login details.';
    bookingInput.focus();
    return;
  }
  const practiceName = nameInput.value.trim().slice(0, 48);
  if (!practiceName) {
    message.textContent = 'Enter a practice name to generate the demo.';
    nameInput.focus();
    return;
  }
  const base = new URL('./', window.location.href);
  const previewUrl = buildPracticeUrl(base.href, {
    name: practiceName,
    accent: accentInput.value,
    logo: compactLogo,
    booking,
  });
  $('preview-url').value = previewUrl;
  $('open-preview').href = previewUrl;
  $('embed-output').value = makeEmbedCode(previewUrl, practiceName);
  $('generated-output').hidden = false;
  message.textContent = 'Practice preview link and embed instructions are ready.';
});

$('copy-url').addEventListener('click', () => copyText($('preview-url'), $('preview-url').value));
$('copy-embed').addEventListener('click', () => copyText($('embed-output'), $('embed-output').value));
updateBrandPreview();
