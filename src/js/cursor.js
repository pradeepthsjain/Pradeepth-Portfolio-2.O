/* Custom focus-bracket cursor (hidden on touch via CSS) */
import { $ } from './utils.js';

const HOT = 'a,button,.wk,.bk,.dc,.pj,.shot';

export function initCursor() {
  const cur = $('.cur'), dot = $('.cur-dot');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  let off = false;
  addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)`;
    // inside the terminal window the laptop's normal cursor takes over (arrow / I-beam / hand)
    const inWin = !!(e.target.closest && e.target.closest('#term .win'));
    if (inWin !== off) { off = inWin; cur.classList.toggle('off', off); dot.classList.toggle('off', off) }
  });
  // if the window closes/minimises under a still mouse, bring the reticle back
  new MutationObserver(() => { if (!document.body.classList.contains('term-open') && off) { off = false; cur.classList.remove('off'); dot.classList.remove('off') } })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  (function loop() { cx += (mx - cx) * .18; cy += (my - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop) })();
  // delegated, so elements rendered later (piano keys, project cards, photos) also "focus"
  // (the tiny macOS window buttons keep the small reticle so they stay easy to aim at)
  document.addEventListener('mouseover', e => cur.classList.toggle('hot', !!(e.target.closest && e.target.closest(HOT) && !e.target.closest('.lights'))));
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) cur.classList.remove('hot') });
}
