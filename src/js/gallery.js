/* Photography: masonry gallery rendered from content, lazy-loaded images over gradient placeholders */
import { $, $$, asset } from './utils.js';

const delay = i => ['', ' d1', ' d2'][i % 3];

export function renderGallery(photos) {
  $('#gallery').innerHTML = photos.map((p, i) => `
    <figure class="shot rv${delay(i)}">
      <div class="ph ${p.placeholder || ''}"${p.ratio ? ` style="aspect-ratio:${p.ratio}"` : ''}>
        ${p.src ? `<img src="${asset(p.src)}" alt="${p.alt || ''}" loading="lazy" decoding="async">` : ''}
      </div>
      <span class="lbl">FRAME ${String(i + 1).padStart(3, '0')}</span>
      <div class="exif"><span>${p.exif?.[0] || ''}</span><span>${p.exif?.[1] || ''}</span></div>
    </figure>`).join('');
  // fade in once developed; if the file is missing, keep the placeholder
  $$('#gallery img').forEach(img => {
    img.addEventListener('load', () => img.classList.add('ok'));
    img.addEventListener('error', () => img.remove());
  });
}
