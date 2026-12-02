/* Piano: playable C4–E5, Web Audio synth, keyboard mapping, rising note roll, demo tune */
import { $, AC, inField } from './utils.js';
import { termOpen } from './terminal.js';
import { trackChord } from './eggs.js';

const START = 60, END = 76; // C4..E5
const blackPC = [1, 3, 6, 8, 10];
const keyMap = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75, ';': 76 };
const rev = Object.fromEntries(Object.entries(keyMap).map(([k, v]) => [v, k.toUpperCase()]));
// a short original melody
const tune = [[64, 0], [67, 300], [72, 600], [71, 900], [67, 1200], [69, 1500], [71, 1800], [72, 2100], [74, 2550], [72, 2850], [69, 3150], [67, 3450], [64, 3900], [65, 4200], [67, 4500], [60, 4950]];

function playNote(midi) {
  const a = AC(), f = 440 * Math.pow(2, (midi - 69) / 12), now = a.currentTime, g = a.createGain();
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.22, now + .01); g.gain.exponentialRampToValueAtTime(.08, now + .35); g.gain.exponentialRampToValueAtTime(.0001, now + 2.2);
  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 8, now); lp.frequency.exponentialRampToValueAtTime(f * 2, now + 1.2);
  [['triangle', 1, .6], ['sine', 2, .25], ['sine', 1, .5]].forEach(([type, mul, vol], i) => {
    const o = a.createOscillator(), og = a.createGain(); o.type = type; o.frequency.value = f * mul; o.detune.value = i === 2 ? 4 : 0; og.gain.value = vol;
    o.connect(og).connect(lp); o.start(now); o.stop(now + 2.3);
  });
  lp.connect(g).connect(a.destination);
}

export function initPiano() {
  const piano = $('#piano'), rollEl = $('#roll');
  const whites = []; for (let m = START; m <= END; m++) if (!blackPC.includes(m % 12)) whites.push(m);
  const keyEls = {};
  whites.forEach(m => { const k = document.createElement('div'); k.className = 'wk'; k.dataset.m = m; k.innerHTML = `<small>${rev[m] || ''}</small>`; piano.appendChild(k); keyEls[m] = k; });
  function layoutBlacks() {
    piano.querySelectorAll('.bk').forEach(b => b.remove());
    const w = piano.clientWidth / whites.length;
    for (let m = START; m <= END; m++) if (blackPC.includes(m % 12)) {
      const idx = whites.indexOf(m - 1), b = document.createElement('div'); b.className = 'bk'; b.dataset.m = m;
      b.style.width = (w * .6) + 'px'; b.style.left = ((idx + 1) * w - w * .3) + 'px'; b.innerHTML = `<small>${rev[m] || ''}</small>`;
      piano.appendChild(b); keyEls[m] = b;
    }
  }
  layoutBlacks(); addEventListener('resize', layoutBlacks);

  function press(m) {
    trackChord(m);
    const el = keyEls[m]; if (!el) return; playNote(m); el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 180);
    const pr = piano.getBoundingClientRect(), kr = el.getBoundingClientRect(), n = document.createElement('div');
    n.className = 'note'; n.style.left = (kr.left - pr.left + 2) + 'px'; n.style.width = (kr.width - 4) + 'px'; n.style.height = '26px';
    rollEl.appendChild(n); setTimeout(() => n.remove(), 2700);
  }
  piano.addEventListener('pointerdown', e => { const k = e.target.closest('[data-m]'); if (k) press(+k.dataset.m) });
  const held = new Set();
  addEventListener('keydown', e => { if (termOpen() || inField()) return; const m = keyMap[e.key.toLowerCase()]; if (m && !held.has(m) && !e.metaKey && !e.ctrlKey) { held.add(m); press(m) } });
  addEventListener('keyup', e => held.delete(keyMap[e.key.toLowerCase()]));
  $('#demo').addEventListener('click', () => tune.forEach(([m, t]) => setTimeout(() => press(m), t)));
}
