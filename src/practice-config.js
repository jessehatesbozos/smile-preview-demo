const LOGO_PREFIX = /^data:image\/(?:png|jpeg|webp);base64,/;
const MAX_LOGO_URL_LENGTH = 18_000;
const validLogoData = (logo) => typeof logo === 'string' && logo.length <= MAX_LOGO_URL_LENGTH && LOGO_PREFIX.test(logo) && /^[\w+/=]+$/.test(logo.slice(logo.indexOf(',') + 1));

export function readPracticeConfig(search = '') {
  const params = new URLSearchParams(search);
  const booking = safeBookingUrl(params.get('booking'));
  const logo = params.get('logo') || '';
  return {
    name: params.get('brand')?.trim().slice(0, 48) || '',
    accent: /^#[\da-f]{6}$/i.test(params.get('accent') || '') ? params.get('accent') : '',
    logo: validLogoData(logo) ? logo : '',
    booking,
  };
}

export function safeBookingUrl(value) {
  if (!value) return '';
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : '';
  } catch { return ''; }
}

export function buildPracticeUrl(baseUrl, config) {
  const url = new URL(baseUrl);
  url.search = '';
  const name = String(config.name || '').trim().slice(0, 48);
  if (name) url.searchParams.set('brand', name);
  if (/^#[\da-f]{6}$/i.test(config.accent || '')) url.searchParams.set('accent', config.accent);
  if (validLogoData(config.logo)) url.searchParams.set('logo', config.logo);
  const booking = safeBookingUrl(config.booking);
  if (booking) url.searchParams.set('booking', booking);
  return url.href;
}

export function makeEmbedCode(previewUrl, title = 'Smile Preview') {
  const safeTitle = (String(title).slice(0, 64).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character])) || 'Smile Preview';
  const safeUrl = String(previewUrl).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '%3C', '>': '%3E', '"': '%22', "'": '%27' })[character]);
  return `<iframe src="${safeUrl}" title="${safeTitle}" allow="camera" loading="lazy" style="width:100%;height:760px;border:0;border-radius:16px"></iframe>`;
}
