/* QuickTake: 4× countdown → flash → printed strip; stat counters */
import { $, $$, wait, reduce, beep } from './utils.js';

export function initBooth() {
  let busy = false;
  $('#snap').addEventListener('click', async () => {
    if (busy) return; busy = true; const strip = $('#strip'); strip.classList.remove('out');
    const faces = [], words = ['Smile', 'Pose', 'Laugh', 'Again!'];
    for (let shot = 0; shot < 4; shot++) {
      for (const n of [3, 2, 1]) { $('#cd').textContent = n; $('#cdtxt').textContent = `Shot ${shot + 1} of 4`; beep(660, .08); await wait(reduce ? 80 : 520); }
      $('#cd').textContent = '●'; beep(1320, .12);
      flash(450);
      faces.push(words[shot]); await wait(300);
    }
    $('#cd').textContent = ':)'; $('#cdtxt').textContent = 'Printing…';
    const d = new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    strip.innerHTML = faces.map(f => `<div>${f}</div>`).join('') + `<small>QUICKTAKE · ${d.toUpperCase()}</small>`;
    requestAnimationFrame(() => strip.classList.add('out'));
    await wait(1800); $('#cdtxt').textContent = 'Done — thanks!';
    setTimeout(() => { strip.classList.remove('out'); $('#cdtxt').textContent = 'Ready'; busy = false }, 4200);
  });

  // counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const n = +e.target.dataset.count, s = performance.now();
    (function c(t) { const p = Math.min((t - s) / 1600, 1); e.target.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))) + (p === 1 && n >= 100 ? '+' : ''); if (p < 1) requestAnimationFrame(c) })(s);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));
}

/* camera flash — also used by the terminal's hidden `cheese` command */
export function flash(duration = 450) {
  $('#flash').animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: 'ease-out' });
}
