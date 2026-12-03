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

/* ---- soft "felt" piano voice ----
   Shift the sound up/down in octaves without changing the keys (e.g. -1 = one octave lower). */
const OCTAVE_SHIFT = 0;
let bus = null; // shared output: gentle compressor + small room reverb

function getBus(a) {
  if (bus && bus.ctx === a) return bus;
  const comp = a.createDynamicsCompressor();
  comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = .005; comp.release.value = .25;
  const dry = a.createGain(), wet = a.createGain(), verb = a.createConvolver();
  dry.gain.value = .85; wet.gain.value = .22;
  // generated impulse: ~1.6s of decaying, darkened noise = small warm room
  const len = Math.floor(a.sampleRate * 1.6), ir = a.createBuffer(2, len, a.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let prev = 0;
    for (let i = 0; i < len; i++) { prev = prev * .7 + (Math.random() * 2 - 1) * .3; d[i] = prev * Math.pow(1 - i / len, 3); }
  }
  verb.buffer = ir;
  const input = a.createGain();
  input.connect(dry).connect(comp); input.connect(verb).connect(wet).connect(comp); comp.connect(a.destination);
  return (bus = { ctx: a, input });
}

function playNote(midi) {
  const a = AC(), now = a.currentTime, out = getBus(a).input;
  const m = midi + OCTAVE_SHIFT * 12, f = 440 * Math.pow(2, (m - 69) / 12);
  const life = 3.2 - (m - 60) * .06;                       // lower notes ring a bit longer

  const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .4;
  lp.frequency.setValueAtTime(Math.min(f * 6, 3200), now);   // felt hammer = soft attack, already mellow
  lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.5, 400), now + 1.5);

  const g = a.createGain();
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.16, now + .012);
  g.gain.exponentialRampToValueAtTime(.06, now + .5); g.gain.exponentialRampToValueAtTime(.0001, now + life);
  lp.connect(g).connect(out);

  // partials: fundamental-heavy, slight string inharmonicity, upper partials die out faster
  [[1, 1], [2, .28], [3, .09], [4, .04], [5, .02]].forEach(([n, amp]) => {
    const fn = f * n * Math.sqrt(1 + .0004 * n * n);
    (n === 1 ? [-1.5, 1.5] : [0]).forEach(cents => {         // two detuned strings on the fundamental
      const o = a.createOscillator(), og = a.createGain();
      o.type = 'sine'; o.frequency.value = fn; o.detune.value = cents;
      og.gain.setValueAtTime(amp * (n === 1 ? .5 : 1), now);
      og.gain.exponentialRampToValueAtTime(.0001, now + life / n + .2);
      o.connect(og).connect(lp); o.start(now); o.stop(now + life + .1);
    });
  });

  // quiet hammer thump
  const nb = a.createBuffer(1, Math.floor(a.sampleRate * .03), a.sampleRate), nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length);
  const ns = a.createBufferSource(), nf = a.createBiquadFilter(), ng = a.createGain();
  ns.buffer = nb; nf.type = 'lowpass'; nf.frequency.value = 700; ng.gain.value = .035;
  ns.connect(nf).connect(ng).connect(out); ns.start(now);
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
