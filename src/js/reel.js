/* Reel: film strip rendered from content, sticky horizontal scroll, lazy muted looping clips */
import { $, $$, asset, reduce } from './utils.js';

export function renderReel(frames) {
  $('#track').innerHTML = frames.map(f => `
    <div class="frame">
      <div class="pic ${f.placeholder || ''}">
        ${f.clip ? `<video muted loop playsinline preload="none" data-src="${asset(f.clip)}"${f.poster ? ` poster="${asset(f.poster)}"` : ''}></video>` : ''}
        <h4>${f.title}</h4>
      </div>
      <div class="meta mono"><span>${f.label || ''}</span><span>${f.duration || ''}</span></div>
    </div>`).join('');
}

export function initReel() {
  const reel = $('#reel'), track = $('#track'), rprog = $('#rprog');
  function reelScroll() {
    const r = reel.getBoundingClientRect(), total = reel.offsetHeight - innerHeight;
    const p = Math.min(Math.max(-r.top / total, 0), 1);
    const max = track.scrollWidth - innerWidth + parseFloat(getComputedStyle(track).paddingLeft);
    track.style.transform = `translateX(${-p * max}px)`; rprog.style.transform = `scaleX(${p})`;
  }
  addEventListener('scroll', reelScroll, { passive: true }); addEventListener('resize', reelScroll); reelScroll();

  // lazy clips: load when a frame nears the viewport, play only while visible
  const vids = $$('#track video');
  vids.forEach(v => {
    v.muted = true;
    v.addEventListener('loadeddata', () => v.classList.add('ok'));
    v.addEventListener('error', () => v.remove());     // missing file → keep the placeholder
  });
  const io = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; }
      if (!reduce) v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: '200px 600px' });
  vids.forEach(v => io.observe(v));
}
