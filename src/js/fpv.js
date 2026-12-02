/* FPV goggle OSD — horizon rolls/pitches with mouse or touch, live telemetry */
import { $ } from './utils.js';

export function initFpv() {
  const osd = $('#osd'), world = $('#world'), lad = $('#ladder');
  const el = { roll: $('#roll'), pitch: $('#pitch'), alt: $('#alt'), spd: $('#spd'), warn: $('#warn'), ftime: $('#ftime'), volt: $('#volt') };
  [-20, -10, 10, 20].forEach(v => { const s = document.createElement('span'); s.style.top = (50 - v * 2.2) + '%'; s.textContent = v; lad.appendChild(s) });
  let roll = 0, pitch = 0, tr = 0, tp = 0, flying = false, ftStart = 0, alt = 12;
  osd.addEventListener('mousemove', e => { const r = osd.getBoundingClientRect(); tr = ((e.clientX - r.left) / r.width - .5) * 60; tp = ((e.clientY - r.top) / r.height - .5) * 40; if (!flying) { flying = true; ftStart = performance.now() } });
  osd.addEventListener('mouseleave', () => { tr = 0; tp = 0; flying = false });
  osd.addEventListener('touchmove', e => { const t = e.touches[0], r = osd.getBoundingClientRect(); tr = ((t.clientX - r.left) / r.width - .5) * 60; tp = ((t.clientY - r.top) / r.height - .5) * 40; flying = true; }, { passive: true });
  (function fpv(t) {
    roll += (tr - roll) * .08; pitch += (tp - pitch) * .08;
    world.style.transform = `rotate(${-roll}deg) translateY(${-pitch * 2.2}%)`;
    lad.style.transform = `translate(-50%,-50%) rotate(${-roll}deg) translateY(${-pitch * 4.4}px)`;
    alt = Math.max(0, alt - pitch * .01 + (flying ? 0 : (12 - alt) * .02));
    el.roll.textContent = Math.round(roll); el.pitch.textContent = Math.round(-pitch);
    el.alt.textContent = String(Math.round(alt)).padStart(3, '0');
    el.spd.textContent = String(Math.round(Math.abs(pitch) * 2.4 + Math.abs(roll) * .6)).padStart(2, '0');
    el.warn.style.display = alt < 3 && flying ? 'block' : 'none';
    if (flying) { const s = (t - ftStart) / 1000 | 0; el.ftime.textContent = `${String(s / 60 | 0).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; el.volt.textContent = (16.4 - Math.min(s, 600) * .004).toFixed(1) + 'V'; }
    requestAnimationFrame(fpv);
  })(0);
}
