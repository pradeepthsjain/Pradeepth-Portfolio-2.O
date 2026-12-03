/* Hero: name letter reveal, scrambling role, autofocus box, nav timecode */
import { $, $$ } from './utils.js';

let roles = [], ri = 0, roleEl;
const glyph = '!<>-_\\/[]{}—=+*^?#01';

export function initHero(roleList, stack = []) {
  roles = roleList; roleEl = $('#role');
  roleEl.textContent = roles[0];
  $('#heroStack').innerHTML = stack.map((s, i) => `<span${i ? ' class="d"' : ''}>${s}</span>`).join('');

  // split name into letters (hidden until intro)
  const nameEl = $('#name');
  nameEl.innerHTML = [...nameEl.textContent].map(c => `<span class="ch">${c}</span>`).join('');

  // autofocus box follows the cursor
  const hero = $('.hero'), fbox = $('#fbox'); let fx = 0, fy = 0, ftx = 0, fty = 0;
  hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); ftx = e.clientX - r.left - 60; fty = e.clientY - r.top - 40; });
  (function fl() { fx += (ftx - fx) * .08; fy += (fty - fy) * .08; fbox.style.transform = `translate(${fx}px,${fy}px)`; requestAnimationFrame(fl) })();

  // timecode (IST, 24fps)
  const tcEl = $('#tc');
  (function tc() {
    const d = new Date(), ist = d.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour12: false });
    const fr = String(Math.floor(d.getMilliseconds() / 1000 * 24)).padStart(2, '0');
    tcEl.textContent = `${ist}:${fr}`; requestAnimationFrame(tc);
  })();
}

/* called by the loader once the artboard has expanded */
export function intro() {
  $$('#name .ch').forEach((c, i) => c.animate(
    [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 1100, delay: i * 55, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }));
  setTimeout(() => $('.hero').classList.add('ready'), 500);   // eyebrow, lead + buttons fade in
  setTimeout(cycle, 2200);
}

function cycle() {
  ri = (ri + 1) % roles.length; const target = roles[ri], from = roleEl.textContent;
  const len = Math.max(target.length, from.length); let f = 0;
  const q = [...Array(len)].map((_, i) => ({ from: from[i] || '', to: target[i] || '', start: Math.random() * 12 | 0, end: (Math.random() * 12 | 0) + 12 }));
  (function tick() {
    let out = '', done = 0;
    q.forEach(o => { if (f >= o.end) { done++; out += o.to } else if (f >= o.start) { out += glyph[Math.random() * glyph.length | 0] } else out += o.from });
    roleEl.textContent = out; f++;
    if (done < q.length) requestAnimationFrame(tick); else setTimeout(cycle, 2000);
  })();
}
