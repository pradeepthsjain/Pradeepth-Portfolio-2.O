/* Custom focus-bracket cursor (hidden on touch via CSS) */
import { $ } from './utils.js';

const HOT = 'a,button,.wk,.bk,.dc,.pj,.shot';

export function initCursor() {
  const cur = $('.cur'), dot = $('.cur-dot');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px,${my}px)` });
  (function loop() { cx += (mx - cx) * .18; cy += (my - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop) })();
  // delegated, so elements rendered later (piano keys, project cards, photos) also "focus"
  document.addEventListener('mouseover', e => cur.classList.toggle('hot', !!(e.target.closest && e.target.closest(HOT))));
  document.addEventListener('mouseout', e => { if (!e.relatedTarget) cur.classList.remove('hot') });
}
